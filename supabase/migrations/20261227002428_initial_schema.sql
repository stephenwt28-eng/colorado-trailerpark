-- Baseline migration: captures the schema as it was already applied by hand
-- (via supabase/schema.sql, SQL Editor) in Section 6 of the build guide.
-- Do not re-run this against the original project without first marking it
-- as already applied — see "Database migrations" in the README.

-- =========================================================
-- 1. Who counts as a manager (admin)
-- =========================================================
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- A helper the security rules use: "is the signed-in user a manager?"
-- It lives in a private schema so the public API can't call it directly.
create schema if not exists private;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- =========================================================
-- 2. Tables
-- =========================================================
create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  lot_number text not null,
  full_name text not null,
  email text,
  phone text,
  moved_in_on date,
  moved_out_on date,
  notes text,
  created_at timestamptz not null default now()
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  year text,
  make text,
  model text,
  color text,
  plate text,
  plate_state text,
  created_at timestamptz not null default now()
);

create table public.pets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  name text not null,
  kind text,
  breed text,
  photo_path text,
  created_at timestamptz not null default now()
);

create table public.notices (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  kind text not null
    check (kind in ('conversation', 'written_warning', 'non_compliance', 'other')),
  noted_on date not null default current_date,
  subject text not null,
  details text,
  resolved_on date,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  body text not null,
  is_announcement boolean not null default false,
  emailed_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.lots (
  id uuid primary key default gen_random_uuid(),
  lot_number text not null,
  details text,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create index on public.vehicles (tenant_id);
create index on public.pets (tenant_id);
create index on public.notices (tenant_id);

-- =========================================================
-- 3. Row Level Security: who can read and change what
-- =========================================================
alter table public.admins enable row level security;
alter table public.tenants enable row level security;
alter table public.vehicles enable row level security;
alter table public.pets enable row level security;
alter table public.notices enable row level security;
alter table public.messages enable row level security;
alter table public.lots enable row level security;

-- A signed-in user can see only their own admin row.
create policy "Users can see their own admin row"
  on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

-- Tenant records: managers only.
create policy "Managers manage tenants"
  on public.tenants for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Managers manage vehicles"
  on public.vehicles for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Managers manage pets"
  on public.pets for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Managers manage notices"
  on public.notices for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Messages: anyone can read the ones posted as announcements.
create policy "Anyone can read announcements"
  on public.messages for select to anon, authenticated
  using (is_announcement);

create policy "Managers manage messages"
  on public.messages for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Lots: anyone can read the ones posted as available.
create policy "Anyone can read available lots"
  on public.lots for select to anon, authenticated
  using (is_available);

create policy "Managers manage lots"
  on public.lots for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- =========================================================
-- 4. Grants: which tables the Data API may touch at all
--    (Supabase no longer exposes new tables automatically.)
-- =========================================================
grant select on public.admins to authenticated;
grant select, insert, update, delete
  on public.tenants, public.vehicles, public.pets, public.notices,
     public.messages, public.lots
  to authenticated;
grant select on public.messages, public.lots to anon;

-- =========================================================
-- 5. Private storage bucket for pet photos (5 MB max, images only)
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pet-photos', 'pet-photos', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/gif']
)
on conflict (id) do nothing;

create policy "Managers view pet photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'pet-photos' and (select private.is_admin()));

create policy "Managers upload pet photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'pet-photos' and (select private.is_admin()));

create policy "Managers delete pet photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'pet-photos' and (select private.is_admin()));
