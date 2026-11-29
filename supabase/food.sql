-- Chạy trong Supabase Dashboard → SQL Editor
-- Bảng thực phẩm: tên, công dụng, hạn dùng, vị trí lưu

create table if not exists public.food_items (
  id text primary key,
  name text not null,
  purpose text,
  expires_at date,
  place text not null check (place in ('shelf', 'fridge', 'freezer', 'pantry', 'other')),
  note text,
  created_at date not null default current_date,
  updated_at date not null default current_date
);

create index if not exists food_items_expires_at_idx
  on public.food_items (expires_at);

create index if not exists food_items_place_idx
  on public.food_items (place);

create index if not exists food_items_updated_at_idx
  on public.food_items (updated_at desc);

alter table public.food_items enable row level security;

drop policy if exists "anon_all_food_items" on public.food_items;
create policy "anon_all_food_items"
  on public.food_items
  for all
  to anon, authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on public.food_items to anon, authenticated;
