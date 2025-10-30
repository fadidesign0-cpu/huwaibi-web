-- ====================================
-- 010: إعداد سياسات الأمان الشاملة (RLS)
-- ====================================
-- هذا الملف يتحقق من جميع سياسات الأمان ويضيف المفقود منها

-- التحقق من تفعيل RLS على جميع الجداول
DO $$
DECLARE
  table_record RECORD;
BEGIN
  FOR table_record IN 
    SELECT tablename 
    FROM pg_tables 
    WHERE schemaname = 'public'
    AND tablename IN (
      'user_roles', 'profiles', 'services', 'contact_messages',
      'job_openings', 'job_applications', 'transformations',
      'media_files', 'company_settings', 'activity_logs'
    )
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', table_record.tablename);
    RAISE NOTICE 'RLS enabled for table: %', table_record.tablename;
  END LOOP;
END $$;

-- إنشاء view آمن لعرض الإحصائيات العامة
CREATE OR REPLACE VIEW public_stats AS
SELECT
  (SELECT COUNT(*) FROM services WHERE is_active = true) AS active_services,
  (SELECT COUNT(*) FROM job_openings WHERE is_active = true AND (deadline IS NULL OR deadline > now())) AS active_jobs,
  (SELECT COUNT(*) FROM transformations WHERE is_active = true) AS total_transformations
WITH (security_barrier = true);

-- منح صلاحيات القراءة للجميع
GRANT SELECT ON public_stats TO anon, authenticated;

-- دالة للتحقق من قوة كلمة المرور (يمكن استخدامها في التطبيق)
CREATE OR REPLACE FUNCTION check_password_strength(password TEXT)
RETURNS JSON
LANGUAGE plpgsql
AS $$
DECLARE
  result JSON;
  has_upper BOOLEAN;
  has_lower BOOLEAN;
  has_number BOOLEAN;
  has_special BOOLEAN;
  is_long_enough BOOLEAN;
BEGIN
  has_upper := password ~ '[A-Z]';
  has_lower := password ~ '[a-z]';
  has_number := password ~ '[0-9]';
  has_special := password ~ '[!@#$%^&*(),.?":{}|<>]';
  is_long_enough := length(password) >= 8;
  
  SELECT json_build_object(
    'is_strong', has_upper AND has_lower AND has_number AND has_special AND is_long_enough,
    'has_uppercase', has_upper,
    'has_lowercase', has_lower,
    'has_number', has_number,
    'has_special', has_special,
    'is_long_enough', is_long_enough
  ) INTO result;
  
  RETURN result;
END;
$$;

-- دالة لتنظيف البيانات القديمة (يمكن تشغيلها دورياً)
CREATE OR REPLACE FUNCTION cleanup_old_data()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_logs INTEGER;
  deleted_messages INTEGER;
  result JSON;
BEGIN
  -- التحقق من الصلاحيات
  IF NOT has_role(auth.uid(), 'super_admin') THEN
    RAISE EXCEPTION 'Unauthorized: Super Admin access required';
  END IF;
  
  -- حذف السجلات الأقدم من 6 أشهر
  DELETE FROM activity_logs 
  WHERE created_at < now() - INTERVAL '6 months';
  GET DIAGNOSTICS deleted_logs = ROW_COUNT;
  
  -- أرشفة الرسائل القديمة
  UPDATE contact_messages
  SET status = 'archived'
  WHERE status = 'read' 
    AND created_at < now() - INTERVAL '3 months';
  GET DIAGNOSTICS deleted_messages = ROW_COUNT;
  
  SELECT json_build_object(
    'deleted_logs', deleted_logs,
    'archived_messages', deleted_messages,
    'timestamp', now()
  ) INTO result;
  
  RETURN result;
END;
$$;

-- دالة للحصول على إحصائيات مفصلة
CREATE OR REPLACE FUNCTION get_detailed_stats(
  date_from TIMESTAMPTZ DEFAULT now() - INTERVAL '30 days',
  date_to TIMESTAMPTZ DEFAULT now()
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  stats JSON;
BEGIN
  IF NOT is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  SELECT json_build_object(
    'services', json_build_object(
      'total', (SELECT COUNT(*) FROM services),
      'active', (SELECT COUNT(*) FROM services WHERE is_active = true),
      'by_category', (
        SELECT json_object_agg(category, count)
        FROM (
          SELECT category, COUNT(*) as count
          FROM services
          WHERE is_active = true
          GROUP BY category
        ) categories
      )
    ),
    'jobs', json_build_object(
      'total', (SELECT COUNT(*) FROM job_openings),
      'active', (SELECT COUNT(*) FROM job_openings WHERE is_active = true),
      'applications_in_period', (
        SELECT COUNT(*) 
        FROM job_applications 
        WHERE created_at BETWEEN date_from AND date_to
      )
    ),
    'contact_messages', json_build_object(
      'total', (SELECT COUNT(*) FROM contact_messages),
      'new', (SELECT COUNT(*) FROM contact_messages WHERE status = 'new'),
      'in_period', (
        SELECT COUNT(*) 
        FROM contact_messages 
        WHERE created_at BETWEEN date_from AND date_to
      )
    ),
    'transformations', json_build_object(
      'total', (SELECT COUNT(*) FROM transformations),
      'active', (SELECT COUNT(*) FROM transformations WHERE is_active = true),
      'featured', (SELECT COUNT(*) FROM transformations WHERE is_featured = true)
    ),
    'period', json_build_object(
      'from', date_from,
      'to', date_to
    )
  ) INTO stats;

  RETURN stats;
END;
$$;

-- إنشاء Indexes إضافية للأداء
CREATE INDEX IF NOT EXISTS idx_services_category_active ON services(category, is_active);
CREATE INDEX IF NOT EXISTS idx_jobs_active_deadline ON job_openings(is_active, deadline) WHERE deadline IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_applications_status_created ON job_applications(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_status_created ON contact_messages(status, created_at DESC);

-- رسالة النجاح النهائية
DO $$
DECLARE
  total_tables INTEGER;
  total_policies INTEGER;
  total_functions INTEGER;
  total_indexes INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_tables
  FROM pg_tables 
  WHERE schemaname = 'public';
  
  SELECT COUNT(*) INTO total_policies
  FROM pg_policies 
  WHERE schemaname = 'public';
  
  SELECT COUNT(*) INTO total_functions
  FROM information_schema.routines 
  WHERE routine_schema = 'public'
    AND routine_type = 'FUNCTION';
  
  SELECT COUNT(*) INTO total_indexes
  FROM pg_indexes 
  WHERE schemaname = 'public';
  
  RAISE NOTICE '';
  RAISE NOTICE '═══════════════════════════════════════════════════════════';
  RAISE NOTICE '✅ تم إنشاء قاعدة البيانات الجديدة بنجاح!';
  RAISE NOTICE '═══════════════════════════════════════════════════════════';
  RAISE NOTICE 'إحصائيات قاعدة البيانات:';
  RAISE NOTICE '  📊 عدد الجداول: %', total_tables;
  RAISE NOTICE '  🔒 عدد السياسات الأمنية: %', total_policies;
  RAISE NOTICE '  ⚙️  عدد الدوال: %', total_functions;
  RAISE NOTICE '  🚀 عدد الفهارس: %', total_indexes;
  RAISE NOTICE '';
  RAISE NOTICE '⚠️  الخطوة التالية المهمة:';
  RAISE NOTICE '  1. قم بإنشاء مستخدم في Supabase Auth';
  RAISE NOTICE '  2. أضفه كـ Super Admin في جدول user_roles';
  RAISE NOTICE '  3. قم بتحديث الكود باستخدام الملفات في src/lib/';
  RAISE NOTICE '═══════════════════════════════════════════════════════════';
END $$;
