-- ====================================
-- 009: الإعدادات وسجل النشاطات
-- ====================================
-- هذا الملف ينشئ جدول إعدادات الشركة وسجل النشاطات

-- جدول إعدادات الشركة
CREATE TABLE company_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL CHECK (
    length(key) <= 100 AND 
    key ~ '^[a-z0-9_]+$'
  ),
  value TEXT NOT NULL,
  data_type settings_data_type DEFAULT 'string',
  category settings_category DEFAULT 'general',
  description TEXT CHECK (length(description) <= 300),
  is_public BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

-- فهارس للإعدادات
CREATE INDEX idx_settings_category ON company_settings(category);
CREATE INDEX idx_settings_public ON company_settings(is_public);

-- Trigger لتحديث updated_at
CREATE TRIGGER update_company_settings_updated_at 
  BEFORE UPDATE ON company_settings
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- جدول سجل النشاطات
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (length(action) <= 100),
  entity_type TEXT NOT NULL CHECK (length(entity_type) <= 50),
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- فهارس للسجلات
CREATE INDEX idx_logs_user ON activity_logs(user_id);
CREATE INDEX idx_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_logs_action ON activity_logs(action);
CREATE INDEX idx_logs_created ON activity_logs(created_at DESC);

-- دالة لتسجيل النشاط
CREATE OR REPLACE FUNCTION log_activity(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id UUID,
  p_old_values JSONB DEFAULT NULL,
  p_new_values JSONB DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_log_id UUID;
BEGIN
  INSERT INTO activity_logs (
    user_id,
    action,
    entity_type,
    entity_id,
    old_values,
    new_values,
    ip_address
  ) VALUES (
    auth.uid(),
    p_action,
    p_entity_type,
    p_entity_id,
    p_old_values,
    p_new_values,
    inet_client_addr()
  ) RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$;

-- دالة للحصول على إحصائيات لوحة التحكم
CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  stats JSON;
BEGIN
  -- التحقق من الصلاحيات
  IF NOT is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  SELECT json_build_object(
    'total_services', (SELECT COUNT(*) FROM services WHERE is_active = true),
    'total_jobs', (SELECT COUNT(*) FROM job_openings WHERE is_active = true),
    'total_applications', (SELECT COUNT(*) FROM job_applications),
    'new_applications', (SELECT COUNT(*) FROM job_applications WHERE status = 'new'),
    'total_messages', (SELECT COUNT(*) FROM contact_messages),
    'unread_messages', (SELECT COUNT(*) FROM contact_messages WHERE status = 'new'),
    'total_transformations', (SELECT COUNT(*) FROM transformations WHERE is_active = true),
    'total_media', (SELECT COUNT(*) FROM media_files),
    'recent_activities', (
      SELECT json_agg(
        json_build_object(
          'action', action,
          'entity_type', entity_type,
          'created_at', created_at
        )
      )
      FROM (
        SELECT action, entity_type, created_at
        FROM activity_logs
        ORDER BY created_at DESC
        LIMIT 10
      ) recent
    )
  ) INTO stats;

  RETURN stats;
END;
$$;

-- تفعيل RLS
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- سياسات الإعدادات
CREATE POLICY "settings_read_public"
  ON company_settings FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

CREATE POLICY "settings_read_all_admin"
  ON company_settings FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "settings_insert_admin"
  ON company_settings FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "settings_update_admin"
  ON company_settings FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "settings_delete_super_admin"
  ON company_settings FOR DELETE
  TO authenticated
  USING (has_role(auth.uid(), 'super_admin'));

-- سياسات السجلات
CREATE POLICY "logs_read_admin"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "logs_insert_authenticated"
  ON activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() OR is_admin(auth.uid()));

-- إضافة إعدادات افتراضية
INSERT INTO company_settings (key, value, category, is_public, description) VALUES
  ('company_name', 'HUWAIBI Reinigung', 'general', true, 'اسم الشركة'),
  ('company_email', 'info@huwaibi-reinigung.de', 'contact', true, 'البريد الإلكتروني'),
  ('company_phone', '+49 (0) 30 123 456 78', 'contact', true, 'رقم الهاتف'),
  ('company_address', 'Hauptstraße 123, 10115 Berlin', 'contact', true, 'العنوان'),
  ('business_hours', '{"monday": "8:00-18:00", "tuesday": "8:00-18:00", "wednesday": "8:00-18:00", "thursday": "8:00-18:00", "friday": "8:00-18:00"}', 'business', true, 'أوقات العمل'),
  ('site_title', 'HUWAIBI - خدمات التنظيف الاحترافية', 'seo', true, 'عنوان الموقع'),
  ('site_description', 'نقدم خدمات تنظيف احترافية للمكاتب والمنازل في برلين', 'seo', true, 'وصف الموقع')
ON CONFLICT (key) DO NOTHING;

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء جداول الإعدادات والسجلات بنجاح';
END $$;
