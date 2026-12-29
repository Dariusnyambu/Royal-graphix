create table if not exists public.billing_settings (id int primary key default 1 check (id = 1), data jsonb not null);
alter table public.billing_settings enable row level security;
create policy "Anyone reads billing settings" on public.billing_settings for select using (true);
create policy "Admin writes billing settings" on public.billing_settings for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
alter table public.billing_documents drop constraint if exists billing_documents_kind_check;
alter table public.billing_documents add constraint billing_documents_kind_check check (kind in ('quotation','invoice','receipt'));
