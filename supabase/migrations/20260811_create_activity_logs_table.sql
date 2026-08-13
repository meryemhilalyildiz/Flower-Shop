-- Activity Logs Tablosu - Master Admin Paneli için
-- Tüm kullanıcı işlemlerini loglamak için kullanılır

CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email TEXT,
  action TEXT NOT NULL, -- işlem tipi: 'login', 'logout', 'order_created', 'order_updated', 'admin_role_changed', etc.
  entity_type TEXT, -- 'order', 'product', 'user', 'category', etc.
  entity_id TEXT, -- ilgili kayıt ID'si
  details JSONB DEFAULT '{}', -- işlem detayları (eski değerler, yeni değerler, etc.)
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Politikaları
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Super admin'ler tüm logları görebilir (auth metadata kontrolü ile)
CREATE POLICY "Activity logs viewable by super_admin"
ON activity_logs
FOR SELECT
USING (
  (SELECT role FROM profiles WHERE id = auth.uid()) = 'super_admin'
);

-- Herkes log ekleyebilir (kullanıcı işlemleri için)
CREATE POLICY "Anyone can insert activity logs"
ON activity_logs
FOR INSERT
WITH CHECK (true);

-- İndeksler
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- Logları otomatik temizleme (90 günden eski logları sil)
-- Not: Bu fonksiyon cron job ile çağrılabilir
CREATE OR REPLACE FUNCTION cleanup_old_activity_logs()
RETURNS void AS $$
BEGIN
  DELETE FROM activity_logs 
  WHERE created_at < NOW() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;