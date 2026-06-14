-- ============================================================
-- YOUKEN Migration: access_requests table
-- Run this once in your Supabase SQL Editor
-- ============================================================

create table if not exists access_requests (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  org         text,
  source      text default 'landing_page',
  status      text default 'pending',   -- pending | contacted | onboarded | rejected
  notes       text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Index for duplicate checks (see access.controller.ts)
create index if not exists access_requests_email_idx
  on access_requests(email, created_at);

-- Auto-update updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_access_requests_updated_at
  before update on access_requests
  for each row execute function update_updated_at_column();

-- Row-level security (optional but recommended)
alter table access_requests enable row level security;

-- Allow the backend (anon key) to insert and read
create policy "Backend can insert access requests"
  on access_requests for insert
  with check (true);

create policy "Backend can read access requests"
  on access_requests for select
  using (true);
