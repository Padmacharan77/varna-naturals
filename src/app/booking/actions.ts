"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { bookingContactSchema } from "@/lib/booking-contact";
import { consultation, practitioners } from "@/lib/consultation";

const bookingSchema = bookingContactSchema.extend({
  reference: z.string().transform((reference) => reference.replace(/\s/g, ""))
    .pipe(z.string().regex(/^[0-9]{12}$/, "Enter the 12-digit UPI reference from your payment app.")),
});

type BookingFields = Record<keyof typeof bookingSchema.shape, string>;

export type BookingState =
  | { status: "initial" }
  | {
      status: "invalid";
      values: BookingFields;
      errors: Partial<Record<keyof BookingFields, string[]>>;
    }
  | {
      status: "ready";
      values: BookingFields;
      doctorName: string;
      bookingReference: string;
      whatsAppUrl: string;
    };

export async function prepareBookingMessage(
  _previous: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const read = (field: string, maxLength: number) => {
    const value = formData.get(field);
    return typeof value === "string" ? value.trim().slice(0, maxLength + 1) : "";
  };
  const values: BookingFields = {
    name: read("name", 100),
    email: read("email", 254),
    phone: read("phone", 25),
    doctor: read("doctor", 20),
    reference: read("reference", 24),
  };
  const parsed = bookingSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "invalid", values, errors: z.flattenError(parsed.error).fieldErrors };
  }

  const { name, email, phone, doctor, reference } = parsed.data;
  const selectedDoctor = practitioners.find(({ id }) => id === doctor);
  if (!selectedDoctor) {
    return { status: "invalid", values, errors: { doctor: ["Choose a practitioner."] } };
  }

  const bookingReference = "VN-" + randomBytes(6).toString("hex").toUpperCase();
  const message = [
    "Hello Varna Naturals, please verify my consultation payment and call me to arrange an appointment.",
    "",
    "Booking reference: " + bookingReference,
    "Name: " + name,
    "Email: " + email,
    "Mobile: " + phone,
    "Practitioner: " + selectedDoctor.name,
    "Consultation fee: " + consultation.fee,
    "UPI reference: " + reference,
    "Status: Awaiting payment verification",
  ].join("\n");
  const whatsAppUrl = new URL("https://wa.me/" + consultation.phone.replace(/\D/g, ""));
  whatsAppUrl.searchParams.set("text", message);

  return {
    status: "ready",
    values: parsed.data,
    doctorName: selectedDoctor.name,
    bookingReference,
    whatsAppUrl: whatsAppUrl.toString(),
  };
}
