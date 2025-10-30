-- ====================================
-- 008: نظام الملفات الإعلامية (Media System)
-- ====================================
-- هذا الملف ينشئ جدول الملفات الإعلامية

-- جدول الملفات الإعلامية
CREATE TABLE media_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL CHECK (length(original_name) <= 255),
  file_path TEXT NOT NULL,
  file_size BIGINT NOT NULL CHECK (file_size > 0),
  file_type TEXT NOT NULL CHECK (length(file_type) <= 50),
  mime_type TEXT NOT NULL CHECK (length(mime_type) <= 100),
  folder TEXT CHECK (length(folder) <= 200),
  dimensions JSONB,
  width INTEGER,
  height INTEGER,
  alt_text TEXT CHECK (length(alt_text) <= 200),
  caption TEXT CHECK (length(caption) <= 500),
  is_public BOOLEAN DEFAULT false,
  uploaded_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  
  -- قيود إضافية
  CONSTRAINT valid_dimensions CHECK (
    (width IS NULL AND height IS NULL) OR 
    (width > 0 AND height > 0)
  )
);

-- فهارس للأداء
CREATE INDEX idx_media_type ON media_files(file_type);
CREATE INDEX idx_media_folder ON media_files(folder);
CREATE INDEX idx_media_uploaded ON media_files(created_at DESC);
CREATE INDEX idx_media_uploader ON media_files(uploaded_by);
CREATE INDEX idx_media_public ON media_files(is_public);

-- تفعيل RLS
ALTER TABLE media_files ENABLE ROW LEVEL SECURITY;

-- سياسة: الجميع يقرأ الملفات العامة
CREATE POLICY "media_read_public"
  ON media_files FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

-- سياسة: المسؤولون يقرأون كل شيء
CREATE POLICY "media_read_all_admin"
  ON media_files FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يمكنهم الرفع
CREATE POLICY "media_insert_admin"
  ON media_files FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يمكنهم التعديل
CREATE POLICY "media_update_admin"
  ON media_files FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يمكنهم الحذف
CREATE POLICY "media_delete_admin"
  ON media_files FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء نظام الملفات الإعلامية بنجاح';
END $$;
