-- Chạy trong Supabase Dashboard → SQL Editor
-- Bảng chăm vườn: cây/hoa, lịch việc, lịch sử chăm sóc

create table if not exists public.garden_plants (
  id text primary key,
  name text not null,
  kind text not null check (kind in ('flower', 'tree', 'herb', 'lawn', 'other')),
  spot text not null default '',
  water_every_days int not null default 2 check (water_every_days > 0),
  last_watered_at date,
  care_tip text,
  photo_data_url text,
  created_at date not null default current_date,
  updated_at date not null default current_date
);

create table if not exists public.garden_jobs (
  id text primary key,
  title text not null,
  detail text,
  due_at date not null,
  created_at date not null default current_date,
  completed_at date
);

create table if not exists public.garden_care_events (
  id text primary key,
  plant_id text not null references public.garden_plants (id) on delete cascade,
  kind text not null check (kind in ('water', 'fertilize', 'prune', 'other')),
  at date not null,
  action text,
  note text,
  created_at date not null default current_date
);

create index if not exists garden_plants_updated_at_idx
  on public.garden_plants (updated_at desc);

create index if not exists garden_jobs_due_at_idx
  on public.garden_jobs (due_at);

create index if not exists garden_care_events_plant_at_idx
  on public.garden_care_events (plant_id, at desc);

alter table public.garden_plants enable row level security;
alter table public.garden_jobs enable row level security;
alter table public.garden_care_events enable row level security;

drop policy if exists "anon_all_garden_plants" on public.garden_plants;
create policy "anon_all_garden_plants"
  on public.garden_plants
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "anon_all_garden_jobs" on public.garden_jobs;
create policy "anon_all_garden_jobs"
  on public.garden_jobs
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "anon_all_garden_care_events" on public.garden_care_events;
create policy "anon_all_garden_care_events"
  on public.garden_care_events
  for all
  to anon, authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on public.garden_plants to anon, authenticated;
grant select, insert, update, delete on public.garden_jobs to anon, authenticated;
grant select, insert, update, delete on public.garden_care_events to anon, authenticated;
