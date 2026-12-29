create table if not exists public.billing_documents (
  id uuid primary key default gen_random_uuid(),
  seq bigserial,
  project_id uuid references public.projects(id) on delete set null,
  kind text not null check (kind in ('invoice','receipt')),
  total numeric not null check (total >= 0),
  data jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.billing_documents enable row level security;
-- no update or delete policy: issued documents stay as issued
create policy "Admin reads billing" on public.billing_documents for select using (auth.role() = 'authenticated');
create policy "Admin issues billing" on public.billing_documents for insert with check (auth.role() = 'authenticated');
