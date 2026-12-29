create table if not exists public.popups (
  id uuid primary key default gen_random_uuid(),
  name text not null, active boolean not null default false, priority int not null default 0,
  start_at timestamptz, end_at timestamptz, data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
create table if not exists public.popup_settings (id int primary key default 1 check (id = 1), enabled boolean not null default true);
insert into public.popup_settings (id) values (1) on conflict do nothing;
alter table public.popups enable row level security;
alter table public.popup_settings enable row level security;
create policy "Public reads live popups" on public.popups for select
  using (auth.role() = 'authenticated' or (active and (start_at is null or start_at <= now()) and (end_at is null or end_at > now())));
create policy "Admin manages popups" on public.popups for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Anyone reads popup switch" on public.popup_settings for select using (true);
create policy "Admin sets popup switch" on public.popup_settings for update using (auth.role() = 'authenticated');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('popups', 'popups', true, 2097152, array['image/jpeg','image/png','image/webp']) on conflict do nothing;
create policy "Admin uploads posters" on storage.objects for insert with check (bucket_id = 'popups' and auth.role() = 'authenticated');

insert into public.popups (name, active, data) select 'Free business tools', true, jsonb_build_object(
  'label','FREE BUSINESS RESOURCES','heading','Do You Run a Business?',
  'description','Create invoices, work out your selling prices and use other free business tools on our website.',
  'cta','Explore Free Business Tools','url','/tools','secondary','Maybe Later','layout','text','frequency','week','delay',3,'target','all')
where not exists (select 1 from public.popups);
