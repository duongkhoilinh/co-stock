-- Chỉ chạy nếu đã tạo bảng cũ tên categories / locations
-- Đổi sang inventory_categories / inventory_locations

do $$
begin
  if to_regclass('public.categories') is not null
     and to_regclass('public.inventory_categories') is null then
    alter table public.categories rename to inventory_categories;
  end if;

  if to_regclass('public.locations') is not null
     and to_regclass('public.inventory_locations') is null then
    alter table public.locations rename to inventory_locations;
  end if;
end $$;

-- Đổi tên policy cũ (nếu còn)
drop policy if exists "anon_all_categories" on public.inventory_categories;
drop policy if exists "anon_all_locations" on public.inventory_locations;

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
