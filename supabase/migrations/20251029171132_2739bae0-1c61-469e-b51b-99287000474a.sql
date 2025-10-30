-- ====================================
-- نظام الأدوار والصلاحيات الكامل
-- ====================================

-- ====================================
-- 1. إنشاء أنواع البيانات (Enums)
-- ====================================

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

-- ====================================
-- 2. نظام الأدوار الآمن
-- ====================================

-- جدول الأدوار (User Roles)
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  assigned_by UUID REFERENCES auth.users(id),
  assigned_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  
  -- قيود إضافية
  CONSTRAINT user_role_unique UNIQUE (user_id, role),
  CONSTRAINT valid_expiry CHECK (expires_at IS NULL OR expires_at > assigned_at)
);

-- فهارس للأداء
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role);
CREATE INDEX idx_user_roles_active ON user_roles(is_active);
CREATE INDEX idx_user_roles_expires ON user_roles(expires_at) WHERE expires_at IS NOT NULL;

-- دالة آمنة للتحقق من الأدوار (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  )
$$;

-- دالة للتحقق من أي دور إداري
CREATE OR REPLACE FUNCTION is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM user_roles
    WHERE user_id = _user_id
      AND role IN ('super_admin', 'admin')
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  )
$$;

-- دالة للحصول على أعلى دور للمستخدم
CREATE OR REPLACE FUNCTION get_user_highest_role(_user_id UUID)
RETURNS app_role
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role app_role;
BEGIN
  SELECT role INTO user_role
  FROM user_roles
  WHERE user_id = _user_id
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
  ORDER BY 
    CASE role
      WHEN 'super_admin' THEN 1
      WHEN 'admin' THEN 2
      WHEN 'moderator' THEN 3
      WHEN 'viewer' THEN 4
    END
  LIMIT 1;
  
  RETURN user_role;
END;
$$;

-- تفعيل RLS على جدول الأدوار
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- سياسة: المسؤولون فقط يمكنهم القراءة
CREATE POLICY "user_roles_read_admin"
  ON user_roles FOR SELECT
  TO authenticated
  USING (
    is_admin(auth.uid())
  );

-- سياسة: Super Admin فقط يمكنه الإدراج
CREATE POLICY "user_roles_insert_super_admin"
  ON user_roles FOR INSERT
  TO authenticated
  WITH CHECK (
    has_role(auth.uid(), 'super_admin')
  );

-- سياسة: Super Admin فقط يمكنه التعديل
CREATE POLICY "user_roles_update_super_admin"
  ON user_roles FOR UPDATE
  TO authenticated
  USING (
    has_role(auth.uid(), 'super_admin')
  )
  WITH CHECK (
    has_role(auth.uid(), 'super_admin')
  );

-- سياسة: Super Admin فقط يمكنه الحذف
CREATE POLICY "user_roles_delete_super_admin"
  ON user_roles FOR DELETE
  TO authenticated
  USING (
    has_role(auth.uid(), 'super_admin')
  );

-- ====================================
-- 3. نظام الصلاحيات التلقائي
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
  -- عد المستخدمين الموجودين
  SELECT COUNT(*) INTO user_count FROM auth.users;
  
  -- إذا كان هذا أول مستخدم، اجعله super_admin
  IF user_count = 1 THEN
    default_role := 'super_admin';
  ELSE
    default_role := 'viewer';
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
    NEW.id,
    default_role,
    NEW.id,
    now(),
    true
  );
  
  RETURN NEW;
  
EXCEPTION
  WHEN unique_violation THEN
    RETURN NEW;
  WHEN OTHERS THEN
    RETURN NEW;
END;
$$;

-- Trigger لتشغيل الدالة تلقائياً
DROP TRIGGER IF EXISTS on_auth_user_created_assign_role ON auth.users;

CREATE TRIGGER on_auth_user_created_assign_role
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION assign_default_role_to_user();

-- ====================================
-- 4. إضافة دور super_admin للمستخدم الحالي
-- ====================================

INSERT INTO user_roles (user_id, role, assigned_by, is_active)
VALUES ('9fd2bfdf-00cd-4749-8736-b7ecc8c70340', 'super_admin', '9fd2bfdf-00cd-4749-8736-b7ecc8c70340', true)
ON CONFLICT (user_id, role) DO NOTHING;