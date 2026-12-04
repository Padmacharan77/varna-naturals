import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const display = localFont({
  src: "./fonts/source-serif-4.woff2",
  variable: "--font-display",
  weight: "500",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const body = localFont({
  src: "./fonts/instrument-sans.woff2",
  variable: "--font-body",
  weight: "400 600",
  display: "swap",
});

const title = "Varna Naturals | Online Skincare and Wellness Consultation";
const description =
  "Begin a ₹99 doctor-led online skincare and wellness consultation with Varna Naturals and explore our natural skincare range.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: "Varna Naturals", type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={display.variable + " " + body.variable}>
      <body id="home">{children}</body>
    </html>
  );
}
