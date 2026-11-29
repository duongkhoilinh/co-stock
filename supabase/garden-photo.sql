-- Thêm cột ảnh cho garden_plants (chạy nếu đã tạo bảng từ garden.sql cũ)
-- Dashboard → SQL Editor

alter table public.garden_plants
  add column if not exists photo_data_url text;
