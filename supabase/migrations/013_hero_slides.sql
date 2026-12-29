create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  tag text, headline text not null, body text, cta text, cta_link text, secondary text, secondary_link text,
  price text, image text not null, accent boolean not null default false,
  published boolean not null default false, sort int not null default 0
);
alter table public.hero_slides enable row level security;
create policy "Read published slides" on public.hero_slides for select using (published or auth.role() = 'authenticated');
create policy "Admin manages slides" on public.hero_slides for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
