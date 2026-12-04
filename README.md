# Varna Naturals

A Next.js application scaffold using TypeScript, Tailwind CSS, and Supabase.

## Requirements

- Node.js 20.9 or later
- npm

## Setup

Install dependencies:

```powershell
npm install
```

Create a local environment file:

```powershell
Copy-Item .env.example .env.local
```

Fill in the Supabase values when the project credentials are available. Do not commit `.env.local` or put private keys in browser-exposed variables.

## Run locally

```powershell
npm run dev
```

Open <http://localhost:3000>.

## Razorpay test checkout

1. Generate API keys in the Razorpay dashboard with **Test Mode** selected. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env.local`. The test key ID starts with `rzp_test_`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and the server-only `SUPABASE_SECRET_KEY` for a development Supabase project. Apply `supabase/migrations/20261204000000_razorpay_test_bookings.sql` to that project.
3. Restart Next.js and open <http://localhost:3000/booking/razorpay-test>. Use sample contact details and a Razorpay test payment method. A captured test payment should show a test booking reference. You can recheck its status in the same browser tab.

The public booking page at `/booking` uses the PhonePe QR. The Razorpay checkout is disabled on Vercel Production and its test bookings are stored separately. Test payments do not trigger WhatsApp messages or appointments.

## Validation

```powershell
npm run lint
npm run typecheck
npm run build
```

## Project structure

- `src/app/` — Next.js App Router entry points
- `src/components/` — reusable UI components
- `src/lib/` — shared application libraries
- `src/types/` — shared TypeScript types
- `public/images/` — supplied brand and product images

## Deployment

The app is compatible with Vercel. Configure environment variables in the deployment project before enabling integrations.
