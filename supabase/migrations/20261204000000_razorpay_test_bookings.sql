create table public.razorpay_test_bookings (
  id uuid primary key,
  receipt text not null unique check (char_length(receipt) <= 40),
  name text not null,
  email text not null,
  phone text not null,
  doctor text not null check (doctor in ('abinayasri', 'venkatesh')),
  amount integer not null check (amount > 0),
  currency text not null check (currency = 'INR'),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  check ((razorpay_payment_id is null) = (paid_at is null)),
  check (razorpay_payment_id is null or razorpay_order_id is not null)
);

alter table public.razorpay_test_bookings enable row level security;
revoke all on public.razorpay_test_bookings from public, anon, authenticated;
grant select, insert, update on public.razorpay_test_bookings to service_role;
