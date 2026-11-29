-- Cho phép food_items.expires_at null (= không hết hạn)
-- Chạy nếu đã tạo bảng từ food.sql cũ

alter table public.food_items
  alter column expires_at drop not null;
