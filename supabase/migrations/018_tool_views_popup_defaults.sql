create table if not exists public.tool_views (slug text primary key, views bigint not null default 0);
alter table public.tool_views enable row level security;
create policy "Anyone reads tool views" on public.tool_views for select using (true);
create or replace function public.bump_tool(t text) returns void language sql security definer set search_path = public as $$
  insert into tool_views (slug, views) select t, 1 where t ~ '^[a-z-]{2,30}$'
  on conflict (slug) do update set views = tool_views.views + 1
$$;
alter table public.popup_settings add column if not exists defaults jsonb not null default '{"delay":3,"frequency":"week"}';
