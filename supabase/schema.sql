-- Chạy trong Supabase Dashboard → SQL Editor
-- Bảng inventory khớp với InventoryItem trong app

create table if not exists public.inventory_items (
  id text primary key,
  name text not null,
  category text not null default 'Chung',
  location_kind text not null check (location_kind in ('warehouse', 'room', 'garden')),
  location_label text not null default '',
  quantity int not null default 1 check (quantity > 0),
  unit text not null default 'cái',
  condition text not null check (condition in ('good', 'needs_care', 'broken')),
  availability text not null check (availability in ('available', 'borrowed')),
  borrowed_by text,
  borrowed_at date,
  notes text,
  tags text[] not null default '{}', -- legacy column; app no longer uses tags
  -- URL public từ Storage bucket co-inventory (hoặc data URL cũ)
  photo_data_url text,
  updated_at date not null default current_date
);

create index if not exists inventory_items_location_kind_idx
  on public.inventory_items (location_kind);

create index if not exists inventory_items_updated_at_idx
  on public.inventory_items (updated_at desc);

alter table public.inventory_items enable row level security;

-- Dev: anon/authenticated đọc/ghi được. Siết lại khi có Auth.
drop policy if exists "anon_all_inventory" on public.inventory_items;
create policy "anon_all_inventory"
  on public.inventory_items
  for all
  to anon, authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on public.inventory_items to anon, authenticated;

-- Tiếp theo chạy thêm: supabase/catalog.sql (inventory_categories + inventory_locations)
