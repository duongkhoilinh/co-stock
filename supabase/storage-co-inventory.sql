-- Bucket co-inventory: lưu ảnh thiết bị
-- Chạy trong Supabase Dashboard → SQL Editor
-- (Bucket có thể đã tạo sẵn trên UI; script này đảm bảo public + policy)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'co-inventory',
  'co-inventory',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Dev: anon/authenticated đọc + ghi. Siết lại khi có Auth.
drop policy if exists "co_inventory_public_read" on storage.objects;
create policy "co_inventory_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'co-inventory');

drop policy if exists "co_inventory_anon_insert" on storage.objects;
create policy "co_inventory_anon_insert"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'co-inventory');

drop policy if exists "co_inventory_anon_update" on storage.objects;
create policy "co_inventory_anon_update"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'co-inventory')
  with check (bucket_id = 'co-inventory');

drop policy if exists "co_inventory_anon_delete" on storage.objects;
create policy "co_inventory_anon_delete"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'co-inventory');
