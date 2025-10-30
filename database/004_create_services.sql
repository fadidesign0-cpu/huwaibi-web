-- ====================================
-- 004: جدول الخدمات (Services)
-- ====================================
-- هذا الملف ينشئ جدول الخدمات مع جميع القيود والفهارس

-- جدول الخدمات
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 5 AND 200),
  slug TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  short_description TEXT NOT NULL CHECK (length(short_description) <= 200),
  description TEXT NOT NULL CHECK (length(description) BETWEEN 20 AND 2000),
  category service_category NOT NULL,
  price_from DECIMAL(10,2) CHECK (price_from IS NULL OR price_from >= 0),
  price_to DECIMAL(10,2) CHECK (price_to IS NULL OR price_to >= price_from),
  duration_minutes INTEGER CHECK (duration_minutes IS NULL OR duration_minutes > 0),
  features JSONB DEFAULT '[]'::jsonb,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0 CHECK (sort_order >= 0),
  views_count INTEGER DEFAULT 0 CHECK (views_count >= 0),
  meta_title TEXT CHECK (length(meta_title) <= 60),
  meta_description TEXT CHECK (length(meta_description) <= 160),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- فهارس للأداء
CREATE INDEX idx_services_category ON services(category);
CREATE INDEX idx_services_active ON services(is_active);
CREATE INDEX idx_services_featured ON services(is_featured);
CREATE INDEX idx_services_sort ON services(sort_order);
CREATE INDEX idx_services_slug ON services(slug);
CREATE INDEX idx_services_created ON services(created_at DESC);

-- Trigger لتحديث updated_at
CREATE TRIGGER update_services_updated_at 
  BEFORE UPDATE ON services
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- دالة لتوليد slug تلقائياً
CREATE OR REPLACE FUNCTION generate_slug_from_title()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := lower(
      regexp_replace(
        regexp_replace(NEW.title, '[^a-zA-Z0-9\s-]', '', 'g'),
        '\s+', '-', 'g'
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger لتوليد slug
CREATE TRIGGER generate_services_slug 
  BEFORE INSERT OR UPDATE ON services
  FOR EACH ROW 
  EXECUTE FUNCTION generate_slug_from_title();

-- تفعيل RLS
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

-- سياسة: الجميع يقرأ الخدمات النشطة
CREATE POLICY "services_read_active"
  ON services FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- سياسة: المسؤولون يقرأون كل شيء
CREATE POLICY "services_read_all_admin"
  ON services FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يمكنهم الإضافة
CREATE POLICY "services_insert_admin"
  ON services FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يمكنهم التعديل
CREATE POLICY "services_update_admin"
  ON services FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يمكنهم الحذف
CREATE POLICY "services_delete_admin"
  ON services FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء جدول الخدمات بنجاح';
END $$;
