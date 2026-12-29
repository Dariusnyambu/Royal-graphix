alter table public.billing_documents add column if not exists accepted_at timestamptz,
  add column if not exists accepted_name text, add column if not exists accept_comment text;
-- The quotation's random id acts as the secret link
create or replace function public.get_quote(q uuid) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('seq', seq, 'data', data, 'accepted_at', accepted_at, 'accepted_name', accepted_name)
  from billing_documents where id = q and kind = 'quotation'
$$;
create or replace function public.accept_quote(q uuid, who text, note text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  update billing_documents set accepted_at = now(), accepted_name = left(trim(who), 120), accept_comment = left(note, 1000)
  where id = q and kind = 'quotation' and accepted_at is null and length(trim(who)) > 1
    and coalesce((data ->> 'expires')::timestamptz > now(), true);
  return found;
end $$;
create table if not exists public.kita_settings (id int primary key default 1 check (id = 1), data jsonb not null);
alter table public.kita_settings enable row level security;
create policy "Anyone reads Kita settings" on public.kita_settings for select using (true);
create policy "Admin writes Kita settings" on public.kita_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
