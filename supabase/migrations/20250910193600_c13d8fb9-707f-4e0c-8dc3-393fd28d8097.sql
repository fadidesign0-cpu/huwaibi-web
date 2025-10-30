-- إنشاء مخزن للملفات (CV files)
INSERT INTO storage.buckets (id, name, public) VALUES ('applications', 'applications', false);

-- سياسات الأمان لمخزن الملفات
CREATE POLICY "Anyone can upload CV files" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'applications' AND auth.role() = 'anon');

CREATE POLICY "Only admins can view application files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'applications' AND
  EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Only admins can delete application files" ON storage.objects
FOR DELETE USING (
  bucket_id = 'applications' AND
  EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid())
);