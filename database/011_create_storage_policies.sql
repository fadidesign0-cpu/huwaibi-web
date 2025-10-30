-- ====================================
-- 011: نظام أمان التخزين (Storage Security)
-- ====================================
-- هذا الملف ينشئ سياسات الأمان للتخزين

-- إنشاء bucket خاص لطلبات التوظيف
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'applications',
  'applications',
  false,  -- خاص (PRIVATE)
  5242880,  -- 5MB
  ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO UPDATE SET public = false;

-- سياسة: المستخدمون المسجلون يمكنهم رفع السير الذاتية
CREATE POLICY "cv_upload_authenticated"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'applications' AND
  (storage.foldername(name))[1] = 'cvs' AND
  auth.uid() IS NOT NULL
);

-- سياسة: المسؤولون فقط يمكنهم قراءة السير الذاتية
CREATE POLICY "cv_read_admin_only"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'applications' AND
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
    AND is_active = true
  )
);

-- سياسة: المسؤولون فقط يمكنهم حذف السير الذاتية
CREATE POLICY "cv_delete_admin_only"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'applications' AND
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
    AND is_active = true
  )
);

-- إنشاء bucket للملفات الإعلامية (عام مع RLS)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES (
  'media',
  'media',
  true,  -- عام ولكن مع RLS
  10485760  -- 10MB
)
ON CONFLICT (id) DO NOTHING;

-- سياسة: الجميع يقرأ الملفات العامة فقط
CREATE POLICY "media_read_public"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'media' AND
  (storage.foldername(name))[1] = 'public'
);

-- سياسة: المسؤولون يقرأون جميع الملفات الإعلامية
CREATE POLICY "media_read_admin"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'media' AND
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
    AND is_active = true
  )
);

-- سياسة: المسؤولون فقط يمكنهم رفع الملفات
CREATE POLICY "media_upload_admin"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'media' AND
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
    AND is_active = true
  )
);

-- سياسة: المسؤولون فقط يمكنهم تحديث الملفات
CREATE POLICY "media_update_admin"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'media' AND
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
    AND is_active = true
  )
);

-- سياسة: المسؤولون فقط يمكنهم حذف الملفات
CREATE POLICY "media_delete_admin"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'media' AND
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
    AND is_active = true
  )
);

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء سياسات أمان التخزين بنجاح';
  RAISE NOTICE '📦 Buckets: applications (private), media (public with RLS)';
END $$;
