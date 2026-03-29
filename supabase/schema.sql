-- GraniteSpecs Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================================
-- NHDOT DISTRICTS
-- ============================================================
create table if not exists nhdot_districts (
  id uuid primary key default uuid_generate_v4(),
  district_number integer not null unique,
  hq_city text not null,
  office_address text,
  phone text,
  email text,
  counties_covered text[] not null default '{}',
  created_at timestamptz default now()
);

-- ============================================================
-- TOWNS
-- ============================================================
create table if not exists towns (
  id uuid primary key default uuid_generate_v4(),
  town_name text not null,
  county text not null,
  nhdot_district_id uuid references nhdot_districts(id),
  dpw_name text,
  dpw_title text,
  dpw_phone text,
  dpw_direct_phone text,
  dpw_cell_phone text,
  dpw_email text,
  dpw_website text,
  inspector_name text,
  inspector_title text,
  inspector_phone text,
  inspector_cell_phone text,
  inspector_email text,
  permit_excavation_cost numeric(10,2),
  permit_road_opening_cost numeric(10,2),
  permit_sewer_cost numeric(10,2),
  permit_online_url text,
  has_municipal_sewer boolean default false,
  has_municipal_water boolean default false,
  sewer_district_name text,
  water_district_name text,
  owns_row_utilities boolean default false,
  cutback_inches integer default 12,
  saw_cut_required boolean default true,
  infrared_required boolean default false,
  base_course_spec text,
  surface_course_spec text,
  temp_patch_max_days integer,
  town_does_final_paving boolean default false,
  asphalt_cost_low numeric(10,2),
  asphalt_cost_high numeric(10,2),
  traffic_detail_required boolean default false,
  traffic_min_officers integer,
  notes text,
  last_verified_date date,
  verified_by text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(town_name, county)
);

-- ============================================================
-- TOWN PERMITS (flexible permit type + cost storage)
-- ============================================================
create table if not exists town_permits (
  id uuid primary key default uuid_generate_v4(),
  town_id uuid references towns(id) on delete cascade,
  permit_type text not null,
  cost numeric(10,2),
  cost_unit text default 'flat',
  notes text,
  sort_order integer default 0,
  created_at timestamptz default now()
);

alter table town_permits enable row level security;

create policy "Public read town_permits"
  on town_permits for select using (true);

create policy "Admin manage town_permits"
  on town_permits for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ============================================================
-- TOWN CONTACTS (additional named contacts beyond dpw/inspector)
-- ============================================================
create table if not exists town_contacts (
  id uuid primary key default uuid_generate_v4(),
  town_id uuid references towns(id) on delete cascade,
  department text not null,
  name text,
  title text,
  phone text,
  cell_phone text,
  email text,
  sort_order integer default 0,
  created_at timestamptz default now()
);

alter table town_contacts enable row level security;

create policy "Public read town_contacts"
  on town_contacts for select using (true);

create policy "Admin manage town_contacts"
  on town_contacts for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ============================================================
-- ROADS
-- ============================================================
create table if not exists roads (
  id uuid primary key default uuid_generate_v4(),
  road_name text not null,
  route_number text,
  town_id uuid references towns(id) on delete cascade,
  nhdot_district_id uuid references nhdot_districts(id),
  jurisdiction text not null check (jurisdiction in ('town', 'state')),
  moratorium_active boolean default false,
  moratorium_expiry_date date,
  moratorium_fee_per_sqft numeric(10,2),
  municipal_sewer_available boolean default false,
  municipal_water_available boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- REPAIR METHOD PERMISSIONS
-- ============================================================
create table if not exists repair_method_permissions (
  id uuid primary key default uuid_generate_v4(),
  town_id uuid references towns(id) on delete cascade,
  repair_method text not null check (
    repair_method in ('cipp', 'pipe_burst', 'open_cut', 'point_repair')
  ),
  permission_status text not null check (
    permission_status in ('allowed', 'denied', 'conditional')
  ),
  denial_reason text,
  conditions text,
  required_standards text,
  pre_approval_required boolean default false,
  pre_approval_days integer,
  cctv_required_before boolean default false,
  cctv_required_after boolean default false,
  method_approval_fee numeric(10,2),
  created_at timestamptz default now(),
  unique(town_id, repair_method)
);

-- ============================================================
-- MUNICIPAL ANOMALIES
-- ============================================================
create table if not exists municipal_anomalies (
  id uuid primary key default uuid_generate_v4(),
  town_id uuid references towns(id) on delete cascade,
  anomaly_type text not null,
  alert_level text not null check (alert_level in ('red', 'orange', 'blue')),
  title text not null,
  description text not null,
  applies_to_water boolean default false,
  applies_to_sewer boolean default false,
  applies_to_roadway boolean default false,
  applies_to_yard boolean default false,
  potential_savings numeric(10,2),
  potential_extra_cost numeric(10,2),
  contact_name text,
  contact_phone text,
  verified_date date,
  created_at timestamptz default now()
);

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text default 'user' check (role in ('user', 'admin')),
  subscription_status text default 'free' check (
    subscription_status in ('free', 'active', 'cancelled', 'past_due')
  ),
  subscription_end_date timestamptz,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  towns_accessed text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- JOB HISTORY
-- ============================================================
create table if not exists job_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  town_name text not null,
  county text not null,
  utility_type text,
  repair_method text,
  work_location text,
  road_type text,
  work_type text,
  pipe_size text,
  depth text,
  results_snapshot jsonb,
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table towns enable row level security;
alter table nhdot_districts enable row level security;
alter table roads enable row level security;
alter table repair_method_permissions enable row level security;
alter table municipal_anomalies enable row level security;
alter table profiles enable row level security;
alter table job_history enable row level security;

-- Public read on spec tables
create policy "Public read towns"
  on towns for select using (true);

create policy "Public read districts"
  on nhdot_districts for select using (true);

create policy "Public read roads"
  on roads for select using (true);

create policy "Public read repair permissions"
  on repair_method_permissions for select using (true);

create policy "Public read anomalies"
  on municipal_anomalies for select using (true);

-- Admin full access on spec tables
create policy "Admin manage towns"
  on towns for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admin manage districts"
  on nhdot_districts for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admin manage roads"
  on roads for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admin manage repair permissions"
  on repair_method_permissions for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admin manage anomalies"
  on municipal_anomalies for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Profile policies
create policy "Users read own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Admin read all profiles"
  on profiles for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Job history policies
create policy "Users manage own history"
  on job_history for all using (auth.uid() = user_id);

-- ============================================================
-- AUTO-CREATE PROFILE ON USER SIGNUP
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger towns_updated_at
  before update on towns
  for each row execute procedure public.set_updated_at();

create trigger roads_updated_at
  before update on roads
  for each row execute procedure public.set_updated_at();
