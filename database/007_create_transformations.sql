-- ====================================
-- 007: جدول المشاريع المميزة (Transformations)
-- ====================================
-- هذا الملف ينشئ جدول المشاريع قبل وبعد

-- جدول المشاريع المميزة
CREATE TABLE transformations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 5 AND 200),
  description TEXT CHECK (length(description) <= 1000),
  before_image TEXT NOT NULL,
  after_image TEXT NOT NULL,
  location TEXT CHECK (length(location) <= 200),
  project_date DATE,
  service_type TEXT CHECK (length(service_type) <= 100),
  duration_days INTEGER CHECK (duration_days IS NULL OR duration_days > 0),
  team_size INTEGER CHECK (team_size IS NULL OR team_size > 0),
  client_name TEXT CHECK (length(client_name) <= 150),
  testimonial TEXT CHECK (length(testimonial) <= 1000),
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0 CHECK (sort_order >= 0),
  views_count INTEGER DEFAULT 0 CHECK (views_count >= 0),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- فهارس للأداء
CREATE INDEX idx_transformations_active ON transformations(is_active);
CREATE INDEX idx_transformations_featured ON transformations(is_featured);
CREATE INDEX idx_transformations_sort ON transformations(sort_order);
CREATE INDEX idx_transformations_project_date ON transformations(project_date DESC NULLS LAST);
CREATE INDEX idx_transformations_created ON transformations(created_at DESC);

-- Trigger لتحديث updated_at
CREATE TRIGGER update_transformations_updated_at 
  BEFORE UPDATE ON transformations
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- تفعيل RLS
ALTER TABLE transformations ENABLE ROW LEVEL SECURITY;

-- سياسة: الجميع يقرأ المشاريع النشطة
CREATE POLICY "transformations_read_active"
  ON transformations FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- سياسة: المسؤولون يقرأون كل شيء
CREATE POLICY "transformations_read_all_admin"
  ON transformations FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يمكنهم الإضافة
CREATE POLICY "transformations_insert_admin"
  ON transformations FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يمكنهم التعديل
CREATE POLICY "transformations_update_admin"
  ON transformations FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يمكنهم الحذف
CREATE POLICY "transformations_delete_admin"
  ON transformations FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء جدول المشاريع المميزة بنجاح';
END $$;
