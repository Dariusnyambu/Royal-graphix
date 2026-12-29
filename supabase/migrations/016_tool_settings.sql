create table if not exists public.tool_settings (slug text primary key, data jsonb not null);
alter table public.tool_settings enable row level security;
create policy "Anyone reads tool settings" on public.tool_settings for select using (true);
create policy "Admin manages tool settings" on public.tool_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
