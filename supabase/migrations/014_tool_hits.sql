create table if not exists public.tool_hits (id bigserial primary key, ip text not null, action text not null, created_at timestamptz not null default now());
alter table public.tool_hits enable row level security; -- no policies: only the edge function (service role) uses it
