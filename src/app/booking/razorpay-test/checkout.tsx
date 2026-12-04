"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { consultation, practitioners } from "@/lib/consultation";

type PaymentConfirmation = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};
type Contact = Record<"name" | "email" | "phone" | "doctor", string>;
type PaymentState =
  | { status: "checkout"; keyId: string; orderId: string; amount: number; currency: string }
  | { status: "pending" }
  | { status: "paid"; reference: string };
type CheckoutRequest =
  | { action: "order"; bookingId: string; contact: Contact }
  | { action: "status"; bookingId: string }
  | { action: "verify"; bookingId: string; orderId: string; paymentId: string; signature: string };
type RazorpayConstructor = new (options: {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (confirmation: PaymentConfirmation) => void;
  modal: { ondismiss: () => void };
}) => { open: () => void };

const endpoint = "/api/booking/razorpay-test";
const storageKey = "varna-razorpay-test-booking";
let checkoutScript: Promise<RazorpayConstructor> | undefined;

function loadRazorpay() {
  const current = () => (window as Window & { Razorpay?: RazorpayConstructor }).Razorpay;
  const existing = current();
  if (existing) return Promise.resolve(existing);
  checkoutScript ??= new Promise<RazorpayConstructor>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    const fail = () => {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("Razorpay checkout could not load. Try again."));
    };
    const timeout = window.setTimeout(fail, 12_000);
    script.onerror = fail;
    script.onload = () => {
      const constructor = current();
      if (!constructor) return fail();
      window.clearTimeout(timeout);
      resolve(constructor);
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    checkoutScript = undefined;
    throw error;
  });
  return checkoutScript;
}

async function sendPaymentRequest(body: CheckoutRequest): Promise<PaymentState> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "The test checkout is temporarily unavailable.");
  return data;
}

function savedBooking(next?: string | null) {
  try {
    if (next === undefined) return sessionStorage.getItem(storageKey);
    if (next === null) sessionStorage.removeItem(storageKey);
    else sessionStorage.setItem(storageKey, next);
  } catch {
    // Keep checkout usable when the browser blocks session storage.
  }
  return null;
}

export default function Checkout() {
  const [availability, setAvailability] = useState<"loading" | "enabled" | "offline">("loading");
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [payment, setPayment] = useState<PaymentState | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const processing = useRef(false);
  const paidHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal }).then(async (response) => {
      const { enabled } = await response.json();
      if (controller.signal.aborted) return;
      setAvailability(enabled ? "enabled" : "offline");
      if (enabled) setBookingId(savedBooking());
    }).catch(() => {
      if (!controller.signal.aborted) setAvailability("offline");
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (payment?.status === "paid") paidHeading.current?.focus();
  }, [payment]);

  function setProcessing(value: boolean) {
    processing.current = value;
    setBusy(value);
  }

  async function reconcile(request: Extract<CheckoutRequest, { action: "status" | "verify" }>) {
    setProcessing(true);
    setError("");
    setNotice("Checking payment with Razorpay…");
    try {
      const result = await sendPaymentRequest(request);
      setPayment(result);
      setNotice(result.status === "pending" ? "Payment is awaiting confirmation. Check again after completing the test payment." : "");
    } catch (failure) {
      setNotice("");
      setError(failure instanceof Error ? failure.message : "The payment could not be checked. Try again.");
    } finally {
      setProcessing(false);
    }
  }

  async function begin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processing.current) return;
    const fields = new FormData(event.currentTarget);
    const read = (name: keyof Contact) => String(fields.get(name) ?? "").trim();
    const contact = {
      name: read("name"), email: read("email"), phone: read("phone"), doctor: read("doctor"),
    };
    const id = bookingId ?? window.crypto.randomUUID();
    setBookingId(id);
    savedBooking(id);
    setProcessing(true);
    setNotice("Opening Razorpay Test Mode…");
    setError("");

    try {
      const Razorpay = await loadRazorpay();
      const result = await sendPaymentRequest({ action: "order", bookingId: id, contact });
      setPayment(result);
      setNotice("");
      if (result.status !== "checkout") {
        setProcessing(false);
        return;
      }
      let verifying = false;
      const mobile = contact.phone.replace(/[()\s-]/g, "");
      const checkout = new Razorpay({
        key: result.keyId,
        order_id: result.orderId,
        amount: result.amount,
        currency: result.currency,
        name: "Varna Naturals",
        description: "Online consultation · test payment",
        prefill: {
          name: contact.name, email: contact.email, contact: /^\d{10}$/.test(mobile) ? `+91${mobile}` : mobile,
        },
        theme: { color: "#193e2f" },
        handler: (confirmation) => {
          verifying = true;
          void reconcile({
            action: "verify", bookingId: id, orderId: confirmation.razorpay_order_id,
            paymentId: confirmation.razorpay_payment_id, signature: confirmation.razorpay_signature,
          });
        },
        modal: { ondismiss: () => {
          if (verifying) return;
          setNotice("Checkout closed. You can reopen it or check payment status below.");
          setProcessing(false);
        } },
      });
      checkout.open();
    } catch (failure) {
      setNotice("");
      setError(failure instanceof Error ? failure.message : "The test checkout could not open. Try again.");
      setProcessing(false);
    }
  }

  function reset() {
    savedBooking(null);
    setBookingId(null);
    setPayment(null);
    setNotice("");
    setError("");
  }

  if (availability !== "enabled") {
    return (
      <section className="booking-review" aria-labelledby="razorpay-availability">
        <h2 id="razorpay-availability">{availability === "loading" ? "Checking availability…" : "Test checkout is unavailable"}</h2>
        {availability === "offline" && <p>Configure the Razorpay test keys and the Supabase connection in a development or preview environment to run a test payment.</p>}
      </section>
    );
  }

  if (payment?.status === "paid") {
    return (
      <section className="booking-review" aria-labelledby="razorpay-result">
        <h2 id="razorpay-result" tabIndex={-1} ref={paidHeading}>Test payment verified</h2>
        <p>Razorpay confirmed the simulated {consultation.fee} payment. No WhatsApp message or appointment was created.</p>
        <dl className="booking-details-list">
          <div><dt>Test booking reference</dt><dd>{payment.reference}</dd></div>
        </dl>
        <div className="booking-actions">
          <button type="button" className="booking-edit" onClick={reset}>Run another test</button>
        </div>
      </section>
    );
  }

  return (
    <form className="booking-form booking-test-form" onSubmit={begin} aria-busy={busy}>
      <section className="booking-details" aria-labelledby="razorpay-details">
        <h2 id="razorpay-details">Your details</h2>
        <fieldset className="booking-fields" disabled={busy}>
          <div className="booking-field"><label htmlFor="test-name">Full name</label>
            <input id="test-name" name="name" autoComplete="off" minLength={2} maxLength={100} required />
          </div>
          <div className="booking-field"><label htmlFor="test-email">Email</label>
            <input id="test-email" name="email" type="email" autoComplete="off" maxLength={254} required />
          </div>
          <div className="booking-field"><label htmlFor="test-phone">Mobile number</label>
            <input id="test-phone" name="phone" type="tel" autoComplete="off" maxLength={25} required />
          </div>
          <div className="booking-field"><label htmlFor="test-doctor">Preferred practitioner</label>
            <select id="test-doctor" name="doctor" defaultValue="" required>
              <option value="" disabled>Choose a practitioner</option>
              {practitioners.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}
            </select>
          </div>
        </fieldset>
      </section>
      <section className="booking-payment" aria-labelledby="razorpay-summary">
        <h2 id="razorpay-summary">Consultation summary</h2>
        <dl className="booking-details-list">
          <div><dt>Online consultation</dt><dd>{consultation.fee}</dd></div>
          <div><dt>Payment mode</dt><dd>Test Mode</dd></div>
        </dl>
        <p className="booking-policy">The consultation fee is non-refundable for live bookings.</p>
        <p className="booking-help">This checkout simulates payment. Use Razorpay test payment details.</p>
        <div className="booking-actions">
          <button type="submit" className="button" disabled={busy}>Open Razorpay checkout</button>
          {bookingId && <button type="button" className="booking-edit" disabled={busy}
            onClick={() => void reconcile({ action: "status", bookingId })}>Check payment status</button>}
          {bookingId && <button type="button" className="booking-edit" disabled={busy} onClick={reset}>Start a new test</button>}
        </div>
        {notice && <p className="booking-help" role="status">{notice}</p>}
        {error && <p className="booking-field-error" role="alert">{error}</p>}
      </section>
    </form>
  );
}
