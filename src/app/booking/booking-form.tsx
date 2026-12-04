"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { consultation, practitioners } from "@/lib/consultation";
import { prepareBookingMessage, type BookingState } from "./actions";

const qrImage = "/images/consultation-phonepe-qr.jpeg";
const contactPhoneHref = "tel:" + consultation.phone.replaceAll(" ", "");
const initialState: BookingState = { status: "initial" };
const contactFields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", maxLength: 100 },
  { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "phone", label: "Mobile number", type: "tel", autoComplete: "tel", maxLength: 25 },
] as const;

function FieldError({ field, error }: { field: string; error?: string }) {
  return error ? <p className="booking-field-error" id={field + "-error"}>{error}</p> : null;
}

export default function BookingForm() {
  const [state, formAction, pending] = useActionState(prepareBookingMessage, initialState);
  const [editingReference, setEditingReference] = useState<string>();
  const formRef = useRef<HTMLFormElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const isReview = state.status === "ready" && editingReference !== state.bookingReference;

  useEffect(() => {
    if (isReview) {
      reviewHeading.current?.focus();
    } else if (state.status === "invalid") {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    } else if (editingReference) {
      formRef.current?.querySelector("input")?.focus();
    }
  }, [state, isReview, editingReference]);

  if (state.status === "ready" && isReview) {
    const details = [
      ["Booking reference", state.bookingReference],
      ["Name", state.values.name],
      ["Email", state.values.email],
      ["Mobile number", state.values.phone],
      ["Practitioner", state.doctorName],
      ["Consultation fee", consultation.fee],
      ["UPI reference", state.values.reference],
    ];

    return (
      <section className="booking-review" aria-labelledby="review-title">
        <p className="booking-status">Awaiting payment verification</p>
        <h2 id="review-title" ref={reviewHeading} tabIndex={-1}>Review your booking details</h2>
        <p>Share these details with Varna Naturals on WhatsApp. Our team will check your payment and call you to arrange an appointment.</p>
        <dl className="booking-details-list">
          {details.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <p className="booking-help">WhatsApp opens a draft with these details. Tap Send there to contact our team.</p>
        <div className="booking-actions">
          <a className="button" href={state.whatsAppUrl} referrerPolicy="no-referrer">
            Continue on WhatsApp <span aria-hidden="true">↗</span>
          </a>
          <button type="button" className="booking-edit" onClick={() => setEditingReference(state.bookingReference)}>
            Edit details
          </button>
        </div>
      </section>
    );
  }

  const values = state.status === "initial" ? undefined : state.values;
  const errors = state.status === "invalid" ? state.errors : undefined;

  return (
    <form action={formAction} className="booking-form" ref={formRef} aria-busy={pending}>
      <section className="booking-details" aria-labelledby="details-title">
        <h2 id="details-title">1. Your details</h2>
        <div className="booking-fields">
          {contactFields.map(({ name, label, type, autoComplete, maxLength }) => (
            <div className="booking-field" key={name}>
              <label htmlFor={name}>{label}</label>
              <input
                id={name}
                name={name}
                type={type}
                autoComplete={autoComplete}
                maxLength={maxLength}
                defaultValue={values?.[name]}
                aria-invalid={Boolean(errors?.[name])}
                aria-describedby={errors?.[name] ? name + "-error" : undefined}
                required
              />
              <FieldError field={name} error={errors?.[name]?.[0]} />
            </div>
          ))}
          <div className="booking-field">
            <label htmlFor="doctor">Preferred practitioner</label>
            <select
              key={values?.doctor ?? ""}
              id="doctor"
              name="doctor"
              defaultValue={values?.doctor ?? ""}
              aria-invalid={Boolean(errors?.doctor)}
              aria-describedby={errors?.doctor ? "doctor-error" : undefined}
              required
            >
              <option value="" disabled>Choose a practitioner</option>
              {practitioners.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
            <FieldError field="doctor" error={errors?.doctor?.[0]} />
          </div>
        </div>
      </section>

      <section className="booking-payment" aria-labelledby="payment-title">
        <h2 id="payment-title">2. Pay by UPI</h2>
        <dl className="booking-details-list">
          <div><dt>Online consultation</dt><dd>{consultation.fee}</dd></div>
          <div><dt>Payee shown on QR</dt><dd>Kavitha M</dd></div>
        </dl>
        <p className="booking-policy">The consultation fee is non-refundable.</p>
        <p>Scan the code in your UPI app, check the payee and amount, and pay exactly {consultation.fee}.</p>
        <Image
          className="booking-qr-image"
          src={qrImage}
          width={828}
          height={1599}
          alt="PhonePe payment QR code for Kavitha M"
          unoptimized
        />
        <p className="booking-help">Paying on this phone? Save the QR and open it from your UPI app’s gallery option, if available.</p>
        <a className="text-link" href={qrImage} download>Download QR image</a>
      </section>

      <section className="booking-reference" aria-labelledby="reference-title">
        <h2 id="reference-title">3. Share your payment reference</h2>
        <div className="booking-field">
          <label htmlFor="reference">UPI reference number</label>
          <input
            id="reference"
            name="reference"
            inputMode="numeric"
            autoComplete="off"
            maxLength={24}
            defaultValue={values?.reference}
            aria-invalid={Boolean(errors?.reference)}
            aria-describedby={errors?.reference ? "reference-help reference-error" : "reference-help"}
            required
          />
          <p className="booking-help" id="reference-help">Use the 12-digit UPI reference from the completed transaction in your payment app.</p>
          <FieldError field="reference" error={errors?.reference?.[0]} />
        </div>
        <button type="submit" className="button" disabled={pending}>
          {pending ? "Preparing details…" : "Review booking details"} <span aria-hidden="true">→</span>
        </button>
        <p className="booking-help">Need payment help? <a href={contactPhoneHref}>Call {consultation.phone}</a></p>
      </section>
    </form>
  );
}
