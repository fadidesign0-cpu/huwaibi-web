-- ====================================
-- 001: إنشاء أنواع البيانات (Enums)
-- ====================================
-- هذا الملف ينشئ جميع أنواع البيانات المخصصة المستخدمة في قاعدة البيانات

-- نوع الأدوار (User Roles)
CREATE TYPE app_role AS ENUM (
  'super_admin',  -- صلاحيات كاملة
  'admin',        -- إدارة المحتوى
  'moderator',    -- مراجعة وتعديل
  'viewer'        -- عرض فقط
);

-- نوع حالة رسائل الاتصال
CREATE TYPE contact_status AS ENUM (
  'new',          -- جديدة
  'read',         -- مقروءة
  'replied',      -- تم الرد
  'archived',     -- مؤرشفة
  'spam'          -- بريد مزعج
);

-- نوع الأولوية
CREATE TYPE priority_level AS ENUM (
  'low',          -- منخفضة
  'normal',       -- عادية
  'high',         -- عالية
  'urgent'        -- عاجلة
);

-- نوع التوظيف
CREATE TYPE employment_type AS ENUM (
  'full-time',    -- دوام كامل
  'part-time',    -- دوام جزئي
  'contract',     -- عقد مؤقت
  'temporary',    -- مؤقت
  'internship'    -- تدريب
);

-- نوع المؤهل العلمي
CREATE TYPE education_level AS ENUM (
  'high-school',  -- ثانوية عامة
  'diploma',      -- دبلوم
  'bachelor',     -- بكالوريوس
  'master',       -- ماجستير
  'phd',          -- دكتوراه
  'other'         -- أخرى
);

-- نوع حالة الطلب
CREATE TYPE application_status AS ENUM (
  'new',          -- جديد
  'reviewing',    -- قيد المراجعة
  'shortlisted',  -- القائمة القصيرة
  'interviewed',  -- تمت المقابلة
  'offered',      -- تم العرض
  'accepted',     -- مقبول
  'rejected',     -- مرفوض
  'withdrawn'     -- منسحب
);

-- نوع فئة الخدمة
CREATE TYPE service_category AS ENUM (
  'office',       -- مكاتب
  'home',         -- منازل
  'windows',      -- نوافذ
  'eco',          -- صديق للبيئة
  'specialty'     -- خاص
);

-- نوع فئة الإعدادات
CREATE TYPE settings_category AS ENUM (
  'general',      -- عامة
  'contact',      -- تواصل
  'social',       -- وسائل التواصل
  'seo',          -- محركات البحث
  'business',     -- أعمال
  'integrations'  -- تكاملات
);

-- نوع البيانات في الإعدادات
CREATE TYPE settings_data_type AS ENUM (
  'string',       -- نص
  'number',       -- رقم
  'boolean',      -- منطقي
  'json',         -- JSON
  'array'         -- مصفوفة
);

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء جميع أنواع البيانات (Enums) بنجاح';
END $$;
