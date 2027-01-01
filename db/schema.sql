-- Run once in Supabase: SQL Editor > New query > paste > Run
create table if not exists public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null, business text, phone text not null, email text,
  industry text, message text, page text,
  status text not null default 'new' check (status in ('new','contacted','demo','won','lost')),
  notes text
);
create index if not exists leads_created_at_idx on public.leads (created_at desc);
-- Row level security on, with no public policy: only the server key can read or write.
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
