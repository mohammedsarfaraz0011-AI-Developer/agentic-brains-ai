-- Adds HubSpot sync tracking. "status" still tracks the sale; these columns track only the sync.
alter table public.leads
  add column if not exists hubspot_sync_status text not null default 'pending',
  add column if not exists hubspot_contact_id text,
  add column if not exists hubspot_synced_at timestamptz,
  add column if not exists hubspot_sync_error text,
  add column if not exists source text not null default 'website';

do $$ begin
  if not exists (select 1 from pg_constraint
    where conname = 'leads_hubspot_sync_status_check' and conrelid = 'public.leads'::regclass) then
    alter table public.leads add constraint leads_hubspot_sync_status_check
      check (hubspot_sync_status in ('pending', 'synced', 'failed', 'skipped_missing_email'));
  end if;
end $$;

create index if not exists leads_hubspot_sync_status_idx on public.leads (hubspot_sync_status);

alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant select, insert, update on public.leads to service_role;
