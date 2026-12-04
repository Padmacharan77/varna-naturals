import type { Metadata } from "next";
import Link from "next/link";
import { consultation } from "@/lib/consultation";
import BookingForm from "./booking-form";
import "./booking.css";

export const metadata: Metadata = {
  title: "Book a Consultation | Varna Naturals",
  robots: { index: false, follow: true },
};

export default function BookingPage() {
  return (
    <main className="booking-page">
      <div className="booking-shell">
        <Link className="text-link" href="/">
          <span aria-hidden="true">←</span> Varna Naturals
        </Link>
        <header className="booking-intro">
          <h1>Book a consultation</h1>
          <p>Choose a practitioner, pay {consultation.fee} by UPI, and share the payment reference with our team.</p>
        </header>
        <BookingForm />
      </div>
    </main>
  );
}
