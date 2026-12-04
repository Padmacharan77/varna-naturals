import type { Metadata } from "next";
import Link from "next/link";
import Checkout from "./checkout";
import "../booking.css";
import "./razorpay-test.css";

export const metadata: Metadata = {
  title: "Razorpay Test Checkout | Varna Naturals",
  robots: { index: false, follow: false },
};

export default function RazorpayTestPage() {
  return (
    <main className="booking-page">
      <div className="booking-shell">
        <Link className="text-link" href="/booking">
          <span aria-hidden="true">←</span> Back to QR booking
        </Link>
        <header className="booking-intro">
          <h1>Razorpay test checkout</h1>
          <p>Use sample contact details to try the consultation payment. This test simulates a payment and an appointment is never created.</p>
        </header>
        <Checkout />
      </div>
    </main>
  );
}
