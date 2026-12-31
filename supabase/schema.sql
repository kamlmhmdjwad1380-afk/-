create extension if not exists pgcrypto;
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 tracking_code text unique not null,
 customer_name text not null,
 phone text not null,
 service text not null,
 description text not null,
 files jsonb not null default '[]'::jsonb,
 status text not null default 'ثبت شده' check (status in ('ثبت شده','در انتظار بررسی','در حال انجام','منتظر پرداخت','تکمیل شده','لغو شده')),
 price bigint,
 admin_note text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists orders_tracking_code_idx on public.orders(tracking_code);
create index if not exists orders_phone_idx on public.orders(phone);
alter table public.orders enable row level security;
-- تمام دسترسی‌ها فقط از API سرور با service role انجام می‌شود؛ کلید service role را هرگز در مرورگر قرار ندهید.
-- در Supabase Storage یک bucket خصوصی با نام order-files بسازید.
