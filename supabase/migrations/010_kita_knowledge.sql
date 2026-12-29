create table if not exists public.kita_knowledge (
  id uuid primary key default gen_random_uuid(),
  question text not null, answer text not null, category text not null,
  status text not null default 'draft' check (status in ('draft','published')),
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
create table if not exists public.kita_activity (
  id bigserial primary key, action text not null, snapshot jsonb not null,
  admin text, created_at timestamptz not null default now()
);
alter table public.kita_knowledge enable row level security;
alter table public.kita_activity enable row level security;
create policy "Admin manages knowledge" on public.kita_knowledge for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin reads activity" on public.kita_activity for select using (auth.role() = 'authenticated');

create or replace function public.kita_log() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into kita_activity (action, snapshot, admin)
  values (lower(tg_op), to_jsonb(case when tg_op = 'INSERT' then new else old end), auth.jwt() ->> 'email');
  return null;
end $$;
create trigger kita_log after insert or update or delete on public.kita_knowledge for each row execute function public.kita_log();

-- Visitors get published, enabled answers only. Drafts are searchable by signed-in admins.
create or replace function public.kita_search(q text, drafts boolean default false)
returns setof public.kita_knowledge language sql stable security definer set search_path = public as $$
  with words as (select unnest(tsvector_to_array(to_tsvector('english', left(q, 500)))) w)
  select k.* from kita_knowledge k
  cross join lateral (
    select count(*) filter (where to_tsvector('english', k.question) @@ quote_literal(w)::tsquery) as hit, count(*) as n from words
  ) m
  where k.enabled and (k.status = 'published' or (drafts and auth.role() = 'authenticated'))
    and m.hit > 0 and m.hit * 2 >= m.n
  order by m.hit desc, k.updated_at desc limit 1
$$;
