-- ====================================
-- 000: التراجع الكامل (Rollback)
-- ====================================
-- ⚠️ تحذير: هذا الملف سيحذف جميع التغييرات!
-- استخدمه فقط إذا كنت تريد التراجع التام

-- حذف View
DROP VIEW IF EXISTS public_stats CASCADE;

-- حذف الجداول بالترتيب العكسي (مع CASCADE لحذف التبعيات)
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS company_settings CASCADE;
DROP TABLE IF EXISTS media_files CASCADE;
DROP TABLE IF EXISTS transformations CASCADE;
DROP TABLE IF EXISTS job_applications CASCADE;
DROP TABLE IF EXISTS job_openings CASCADE;
DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;

-- حذف الدوال
DROP FUNCTION IF EXISTS get_detailed_stats CASCADE;
DROP FUNCTION IF EXISTS cleanup_old_data CASCADE;
DROP FUNCTION IF EXISTS check_password_strength CASCADE;
DROP FUNCTION IF EXISTS get_dashboard_stats CASCADE;
DROP FUNCTION IF EXISTS log_activity CASCADE;
DROP FUNCTION IF EXISTS update_applications_count CASCADE;
DROP FUNCTION IF EXISTS set_ip_address CASCADE;
DROP FUNCTION IF EXISTS generate_slug_from_title CASCADE;
DROP FUNCTION IF EXISTS create_profile_for_user CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;
DROP FUNCTION IF EXISTS get_user_highest_role CASCADE;
DROP FUNCTION IF EXISTS is_admin CASCADE;
DROP FUNCTION IF EXISTS has_role CASCADE;

-- حذف أنواع البيانات (Enums)
DROP TYPE IF EXISTS settings_data_type CASCADE;
DROP TYPE IF EXISTS settings_category CASCADE;
DROP TYPE IF EXISTS service_category CASCADE;
DROP TYPE IF EXISTS application_status CASCADE;
DROP TYPE IF EXISTS education_level CASCADE;
DROP TYPE IF EXISTS employment_type CASCADE;
DROP TYPE IF EXISTS priority_level CASCADE;
DROP TYPE IF EXISTS contact_status CASCADE;
DROP TYPE IF EXISTS app_role CASCADE;

-- رسالة التأكيد
DO $$
BEGIN
  RAISE NOTICE '✅ تم التراجع عن جميع التغييرات بنجاح';
  RAISE NOTICE '⚠️  يمكنك الآن استعادة النسخة الاحتياطية';
END $$;
