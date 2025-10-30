-- ====================================
-- 012: نظام الصلاحيات التلقائي
-- ====================================
-- الهدف: إضافة دور افتراضي تلقائياً لكل مستخدم جديد
-- 
-- المنطق:
-- - أول مستخدم → super_admin
-- - باقي المستخدمين → viewer
-- 
-- الأمان:
-- ✅ SECURITY DEFINER مع SET search_path
-- ✅ EXCEPTION handling لمنع فشل التسجيل
-- ✅ AFTER INSERT trigger
-- ✅ RLS policies موجودة على user_roles
-- ====================================

-- ====================================
-- 1. دالة إضافة الدور الافتراضي
-- ====================================

CREATE OR REPLACE FUNCTION assign_default_role_to_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_count INTEGER;
  default_role app_role;
BEGIN
  -- عد المستخدمين الموجودين (بعد إضافة المستخدم الحالي)
  SELECT COUNT(*) INTO user_count FROM auth.users;
  
  -- إذا كان هذا أول مستخدم، اجعله super_admin
  IF user_count = 1 THEN
    default_role := 'super_admin';
    RAISE NOTICE '👑 أول مستخدم تم إنشاؤه - تم تعيينه كـ super_admin';
  ELSE
    -- باقي المستخدمين يحصلون على viewer
    -- يمكن للـ super_admin ترقيتهم لاحقاً من لوحة التحكم
    default_role := 'viewer';
    RAISE NOTICE '👤 مستخدم جديد تم إنشاؤه - تم تعيينه كـ viewer';
  END IF;
  
  -- إدراج الدور في جدول user_roles
  INSERT INTO user_roles (
    user_id, 
    role, 
    assigned_by, 
    assigned_at,
    is_active
  )
  VALUES (
    NEW.id,              -- المستخدم الجديد
    default_role,        -- الدور المحدد
    NEW.id,              -- assigned_by نفسه (تسجيل ذاتي)
    now(),               -- وقت التعيين
    true                 -- نشط
  );
  
  RAISE NOTICE '✅ تم تعيين دور % للمستخدم %', default_role, NEW.email;
  
  RETURN NEW;
  
EXCEPTION
  WHEN unique_violation THEN
    -- المستخدم لديه دور بالفعل (في حالة إعادة التشغيل)
    RAISE WARNING '⚠️  المستخدم % لديه دور بالفعل - تم التخطي', NEW.id;
    RETURN NEW;
  WHEN OTHERS THEN
    -- تسجيل الخطأ ومتابعة (لا نريد أن يفشل التسجيل)
    RAISE WARNING '❌ فشل تعيين الدور للمستخدم %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- تعليق على الدالة
COMMENT ON FUNCTION assign_default_role_to_user IS 
'تعيين دور افتراضي تلقائياً للمستخدمين الجدد:
- أول مستخدم: super_admin
- باقي المستخدمين: viewer
الأمان: SECURITY DEFINER + SET search_path + EXCEPTION handling';

-- ====================================
-- 2. Trigger لتشغيل الدالة تلقائياً
-- ====================================

-- حذف الـ trigger إذا كان موجوداً (لإعادة التشغيل)
DROP TRIGGER IF EXISTS on_auth_user_created_assign_role ON auth.users;

-- إنشاء الـ trigger الجديد
CREATE TRIGGER on_auth_user_created_assign_role
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION assign_default_role_to_user();

-- تعليق على الـ trigger
COMMENT ON TRIGGER on_auth_user_created_assign_role ON auth.users IS 
'يقوم بتعيين دور افتراضي تلقائياً لكل مستخدم جديد يتم تسجيله';

-- ====================================
-- 3. رسالة نجاح
-- ====================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '==================================================';
  RAISE NOTICE '✅ تم إنشاء نظام الصلاحيات التلقائي بنجاح!';
  RAISE NOTICE '';
  RAISE NOTICE '📋 التفاصيل:';
  RAISE NOTICE '   • الدالة: assign_default_role_to_user()';
  RAISE NOTICE '   • الـ Trigger: on_auth_user_created_assign_role';
  RAISE NOTICE '';
  RAISE NOTICE '🔐 السلوك:';
  RAISE NOTICE '   • أول مستخدم → super_admin';
  RAISE NOTICE '   • باقي المستخدمين → viewer';
  RAISE NOTICE '';
  RAISE NOTICE '🧪 للاختبار:';
  RAISE NOTICE '   1. أنشئ مستخدم جديد من Supabase Dashboard';
  RAISE NOTICE '   2. تحقق من جدول user_roles';
  RAISE NOTICE '   3. سجل دخول بالمستخدم الجديد';
  RAISE NOTICE '';
  RAISE NOTICE '⚠️  ملاحظة مهمة:';
  RAISE NOTICE '   - لن يؤثر على المستخدمين الموجودين حالياً';
  RAISE NOTICE '   - يعمل فقط على المستخدمين الجدد';
  RAISE NOTICE '';
  RAISE NOTICE '==================================================';
  RAISE NOTICE '';
END $$;

-- ====================================
-- 4. اختبارات التحقق (اختياري)
-- ====================================

-- التحقق من أن الدالة موجودة
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'assign_default_role_to_user'
  ) THEN
    RAISE EXCEPTION '❌ الدالة assign_default_role_to_user غير موجودة!';
  END IF;
  
  -- التحقق من أن الـ trigger موجود
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'on_auth_user_created_assign_role'
  ) THEN
    RAISE EXCEPTION '❌ الـ trigger on_auth_user_created_assign_role غير موجود!';
  END IF;
  
  RAISE NOTICE '✅ جميع الفحوصات نجحت - النظام جاهز للعمل!';
END $$;
