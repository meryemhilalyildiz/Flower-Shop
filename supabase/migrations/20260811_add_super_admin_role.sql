-- Profiles tablosuna super_admin rolü ekle
-- Mevcut CHECK constraint'i kaldırıp yeni constraint oluştur

-- Önce mevcut constraint'i kaldır
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;

-- Yeni CHECK constraint'i oluştur (super_admin dahil)
ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_role_check 
CHECK (role = ANY (ARRAY['customer'::text, 'admin'::text, 'super_admin'::text, 'courier'::text]));

-- profiles tablosuna is_active ve last_login alanları ekle (kullanıcı yönetimi için)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS last_login timestamp with time zone;