import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Thiếu VITE_SUPABASE_URL hoặc VITE_SUPABASE_ANON_KEY. Kiểm tra file .env rồi restart npm run dev.',
  );
}

if (supabaseAnonKey.startsWith('sb_secret_')) {
  console.warn(
    '[supabase] Đang dùng secret key trên frontend. Hãy đổi sang anon/publishable key trong Project Settings → API.',
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
