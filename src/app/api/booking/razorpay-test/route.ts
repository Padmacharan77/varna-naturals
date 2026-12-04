import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { z } from "zod";
import { bookingContactSchema } from "@/lib/booking-contact";
import { consultation } from "@/lib/consultation";

const currency = "INR";
const orderId = z.string().regex(/^order_[a-zA-Z0-9]{1,40}$/);
const paymentId = z.string().regex(/^pay_[a-zA-Z0-9]{1,40}$/);
const bookingId = z.uuidv4();
const signature = z.string().regex(/^[a-f0-9]{64}$/i);
const requestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("order"), bookingId, contact: bookingContactSchema }),
  z.object({ action: z.literal("status"), bookingId }),
  z.object({ action: z.literal("verify"), bookingId, orderId, paymentId, signature }),
]);

const gatewayOrder = z.object({ id: orderId, amount: z.number(), currency: z.string() });
const gatewayPayment = z.object({
  id: paymentId,
  order_id: orderId,
  amount: z.number(),
  currency: z.string(),
  status: z.string(),
});

type Contact = z.output<typeof bookingContactSchema>;
type Booking = Contact & {
  id: string;
  receipt: string;
  amount: number;
  currency: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
};

class CheckoutError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

function configuration() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;
  if (process.env.VERCEL_ENV === "production" || !keyId?.startsWith("rzp_test_") ||
    !keySecret || !supabaseUrl || !supabaseSecret) {
    return null;
  }
  return { keyId, keySecret, supabaseUrl, supabaseSecret };
}

function json(data: object, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET() {
  await connection();
  return json({ enabled: configuration() !== null });
}

export async function POST(request: Request) {
  const config = configuration();
  if (!config) return json({ error: "Razorpay Test Mode is unavailable in this environment." }, 503);

  const result = requestSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) return json({ error: result.error.issues[0]?.message ?? "Check your booking details." }, 400);
  const input = result.data;

  try {
    const authorization = "Basic " + Buffer.from(`${config.keyId}:${config.keySecret}`).toString("base64");
    const db = createClient(config.supabaseUrl, config.supabaseSecret, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const bookings = () => db.from("razorpay_test_bookings");

    async function readBooking() {
      const { data, error } = await bookings().select().eq("id", input.bookingId).maybeSingle<Booking>();
      if (error) throw error;
      if (!data) throw new CheckoutError(404, "This test booking could not be found.");
      return data;
    }

    async function razorpay(path: string, order?: { amount: number; currency: string; receipt: string }) {
      const response = await fetch(`https://api.razorpay.com/v1${path}`, {
        method: order ? "POST" : "GET",
        headers: {
          Authorization: authorization,
          "Content-Type": "application/json",
        },
        body: order ? JSON.stringify(order) : undefined,
        cache: "no-store",
        signal: AbortSignal.timeout(12_000),
      });
      if (!response.ok) throw new Error(`Razorpay request returned ${response.status}`);
      return response.json();
    }

    const paid = (booking: Booking) => json({ status: "paid", reference: booking.receipt });

    if (input.action === "order") {
      const contact = input.contact;
      const { error } = await bookings().upsert({
        id: input.bookingId,
        receipt: "VN-TEST-" + randomBytes(8).toString("hex").toUpperCase(),
        amount: consultation.amountPaise,
        currency,
        ...contact,
      }, { onConflict: "id", ignoreDuplicates: true });
      if (error) throw error;

      let booking = await readBooking();
      if (booking.name !== contact.name || booking.email !== contact.email ||
        booking.phone !== contact.phone || booking.doctor !== contact.doctor) {
        throw new CheckoutError(409, "Use the same details to reopen this test payment.");
      }

      if (booking.razorpay_payment_id) return paid(booking);
      if (!booking.razorpay_order_id) {
        const order = gatewayOrder.parse(await razorpay("/orders", {
          amount: booking.amount, currency: booking.currency, receipt: booking.receipt,
        }));
        if (order.amount !== booking.amount || order.currency !== booking.currency) {
          throw new Error("Razorpay created an order with unexpected payment terms");
        }
        const { error: attachError } = await bookings().update({ razorpay_order_id: order.id })
          .eq("id", booking.id).is("razorpay_order_id", null);
        if (attachError) throw attachError;
        booking = await readBooking();
      }

      return json({
        status: "checkout",
        keyId: config.keyId,
        orderId: orderId.parse(booking.razorpay_order_id),
        amount: booking.amount,
        currency: booking.currency,
      });
    }

    const booking = await readBooking();
    const storedOrder = booking.razorpay_order_id;
    if (input.action === "verify") {
      if (!storedOrder || storedOrder !== input.orderId) {
        throw new CheckoutError(400, "This payment belongs to a different test booking.");
      }
      const expected = createHmac("sha256", config.keySecret).update(`${storedOrder}|${input.paymentId}`).digest();
      if (!timingSafeEqual(expected, Buffer.from(input.signature, "hex"))) {
        throw new CheckoutError(400, "The test payment signature could not be verified.");
      }
    }

    if (booking.razorpay_payment_id) return paid(booking);
    if (!storedOrder) return json({ status: "pending" });

    const matchesBooking = (payment: z.output<typeof gatewayPayment>) =>
      payment.order_id === storedOrder && payment.amount === booking.amount && payment.currency === booking.currency;
    let captured;
    if (input.action === "verify") {
      const payment = gatewayPayment.parse(await razorpay(`/payments/${input.paymentId}`));
      if (payment.id !== input.paymentId || !matchesBooking(payment)) {
        throw new CheckoutError(400, "The test payment details did not match the booking.");
      }
      if (payment.status === "captured") captured = payment;
    } else {
      const { items } = z.object({ items: z.array(gatewayPayment) }).parse(
        await razorpay(`/orders/${storedOrder}/payments`),
      );
      captured = items.find((payment) => matchesBooking(payment) && payment.status === "captured");
    }

    if (!captured) return json({ status: "pending" });
    const { error } = await bookings().update({ razorpay_payment_id: captured.id, paid_at: new Date().toISOString() })
      .eq("id", booking.id).eq("razorpay_order_id", storedOrder).is("razorpay_payment_id", null);
    if (error) throw error;
    const verified = await readBooking();
    if (verified.razorpay_payment_id !== captured.id) {
      throw new CheckoutError(409, "The saved test payment differs from this attempt.");
    }
    return paid(verified);
  } catch (error) {
    if (error instanceof CheckoutError) return json({ error: error.message }, error.status);
    return json({ error: "The test payment service could not complete this request. Try again." }, 502);
  }
}
