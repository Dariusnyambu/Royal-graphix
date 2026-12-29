create table if not exists public.kita_messages (
  id bigserial primary key,
  conversation_id uuid not null,
  question text not null check (char_length(question) <= 1000),
  answer text not null check (char_length(answer) <= 4000),
  source text not null check (source in ('knowledge','builtin','unanswered','lead')),
  feedback text check (feedback in ('helpful','incorrect')),
  flagged boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.kita_messages enable row level security;
create policy "Visitors log chats" on public.kita_messages for insert with check (feedback is null and not flagged);
create policy "Admin reads chats" on public.kita_messages for select using (auth.role() = 'authenticated');
create policy "Admin reviews chats" on public.kita_messages for update using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
