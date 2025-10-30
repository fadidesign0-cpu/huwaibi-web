-- ====================================
-- تحديث RLS Policies لاستخدام is_admin()
-- ====================================

-- 1. تحديث سياسات services
DROP POLICY IF EXISTS "Only admins can manage services" ON services;
DROP POLICY IF EXISTS "Services are viewable by everyone" ON services;

CREATE POLICY "services_read_all"
  ON services FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "services_insert_admin"
  ON services FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "services_update_admin"
  ON services FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "services_delete_admin"
  ON services FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- 2. تحديث سياسات transformations
DROP POLICY IF EXISTS "Only admins can manage transformations" ON transformations;
DROP POLICY IF EXISTS "Transformations are viewable by everyone" ON transformations;

CREATE POLICY "transformations_read_all"
  ON transformations FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "transformations_insert_admin"
  ON transformations FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "transformations_update_admin"
  ON transformations FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "transformations_delete_admin"
  ON transformations FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- 3. تحديث سياسات contact_messages
DROP POLICY IF EXISTS "Anyone can submit contact messages" ON contact_messages;
DROP POLICY IF EXISTS "Only admins can view and manage messages" ON contact_messages;

CREATE POLICY "contact_messages_insert_all"
  ON contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "contact_messages_read_admin"
  ON contact_messages FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "contact_messages_update_admin"
  ON contact_messages FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "contact_messages_delete_admin"
  ON contact_messages FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- 4. تحديث سياسات job_applications
DROP POLICY IF EXISTS "Anyone can submit job applications" ON job_applications;
DROP POLICY IF EXISTS "Only admins can view and manage applications" ON job_applications;

CREATE POLICY "job_applications_insert_all"
  ON job_applications FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "job_applications_read_admin"
  ON job_applications FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "job_applications_update_admin"
  ON job_applications FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "job_applications_delete_admin"
  ON job_applications FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- 5. تحديث سياسات job_openings
DROP POLICY IF EXISTS "Job openings are viewable by everyone" ON job_openings;
DROP POLICY IF EXISTS "Only admins can manage job openings" ON job_openings;

CREATE POLICY "job_openings_read_active"
  ON job_openings FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "job_openings_read_all_admin"
  ON job_openings FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "job_openings_insert_admin"
  ON job_openings FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "job_openings_update_admin"
  ON job_openings FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "job_openings_delete_admin"
  ON job_openings FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- 6. تحديث سياسات media_files
DROP POLICY IF EXISTS "Media files are viewable by everyone" ON media_files;
DROP POLICY IF EXISTS "Only admins can manage media files" ON media_files;

CREATE POLICY "media_files_read_all"
  ON media_files FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "media_files_insert_admin"
  ON media_files FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "media_files_update_admin"
  ON media_files FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "media_files_delete_admin"
  ON media_files FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- 7. تحديث سياسات company_settings
DROP POLICY IF EXISTS "Settings are viewable by everyone" ON company_settings;
DROP POLICY IF EXISTS "Only admins can manage settings" ON company_settings;

CREATE POLICY "company_settings_read_all"
  ON company_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "company_settings_insert_admin"
  ON company_settings FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "company_settings_update_admin"
  ON company_settings FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "company_settings_delete_admin"
  ON company_settings FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم تحديث جميع سياسات RLS بنجاح';
END $$;