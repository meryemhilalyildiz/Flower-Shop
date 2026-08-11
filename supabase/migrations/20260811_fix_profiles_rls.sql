-- Profiles tablosu için RLS politikaları
-- Sonsuz döngü olmadan basit politika

-- Önce mevcut politikaları temizle
DROP POLICY IF EXISTS "Public Profiles Read" ON profiles;
DROP POLICY IF EXISTS "User Update Own Profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Super admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Super admins can view all profiles" ON profiles;

-- Basit politikalar: Herkes kendi profilini görebilir ve güncelleyebilir
CREATE POLICY "Users can view own profile"
ON profiles
FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON profiles
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- NOT: Super admin için ayrı politika yerine RLS'yi tamamen kapatmak daha güvenli
-- Ya da auth metadata kullanarak kontrol etmek gerekiyor