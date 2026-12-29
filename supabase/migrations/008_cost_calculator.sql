create table if not exists public.calculator_prices (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('type','page','feature')),
  label text not null,
  price numeric check (price >= 0),   -- KES; null = quoted separately
  active boolean not null default true,
  sort serial,
  unique (kind, label)
);
alter table public.calculator_prices enable row level security;
create policy "Read active prices" on public.calculator_prices for select
  using (active or auth.role() = 'authenticated');
create policy "Admin manages prices" on public.calculator_prices for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

insert into public.calculator_prices (kind, label)
select 'type', unnest(array['Personal website','Business website','Corporate website','Portfolio website','Landing page','Blog or news website','Ecommerce website','Custom web application'])
union all select 'page', 'Price per page'
union all select 'feature', unnest(array['Contact forms','WhatsApp integration','Booking system','Blog management','Admin dashboard','Client portal','User registration and login','Ecommerce functionality','Online payments','M-Pesa integration','Product management','Search','API integrations','Email notifications','Analytics dashboard','Custom functionality'])
on conflict do nothing;
