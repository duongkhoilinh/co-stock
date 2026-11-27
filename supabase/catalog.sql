-- Chạy trong Supabase Dashboard → SQL Editor (sau schema.sql)
-- Bảng danh mục + vị trí thiết bị (prefix inventory_)

create table if not exists public.inventory_categories (
  id text primary key,
  name text not null unique,
  description text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.inventory_locations (
  id text primary key,
  kind text not null check (kind in ('warehouse', 'room', 'garden')),
  label text not null,
  description text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (kind, label)
);

create index if not exists inventory_locations_kind_idx on public.inventory_locations (kind);
create index if not exists inventory_categories_sort_idx on public.inventory_categories (sort_order, name);
create index if not exists inventory_locations_sort_idx on public.inventory_locations (sort_order, label);

alter table public.inventory_categories enable row level security;
alter table public.inventory_locations enable row level security;

drop policy if exists "anon_all_inventory_categories" on public.inventory_categories;
create policy "anon_all_inventory_categories"
  on public.inventory_categories
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "anon_all_inventory_locations" on public.inventory_locations;
create policy "anon_all_inventory_locations"
  on public.inventory_locations
  for all
  to anon, authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on public.inventory_categories to anon, authenticated;
grant select, insert, update, delete on public.inventory_locations to anon, authenticated;

-- Seed mặc định (bỏ qua nếu đã có)
insert into public.inventory_categories (id, name, description, sort_order) values
  ('cat-chung', 'Chung', 'Danh mục chung', 0),
  ('cat-dien', 'Dụng cụ điện', 'Máy móc / thiết bị điện', 10),
  ('cat-bep', 'Thiết bị bếp', 'Đồ dùng nhà bếp', 20),
  ('cat-vuon', 'Dụng cụ vườn', 'Làm vườn / tưới tiêu', 30),
  ('cat-vat-tu', 'Vật tư', 'Vật tư tiêu hao', 40)
on conflict (id) do nothing;

insert into public.inventory_locations (id, kind, label, description, sort_order) values
  ('loc-wh-main', 'warehouse', 'Nhà kho chính', 'Dụng cụ, vật tư dự phòng, thùng chứa.', 0),
  ('loc-rm-kitchen', 'room', 'Bếp', 'Đồ dùng nhà bếp và thiết bị nhỏ.', 10),
  ('loc-rm-living', 'room', 'Phòng khách', 'Thiết bị điện và đồ dùng chung.', 20),
  ('loc-gd-backyard', 'garden', 'Sân sau', 'Dụng cụ làm vườn và phân bón.', 30)
on conflict (id) do nothing;
