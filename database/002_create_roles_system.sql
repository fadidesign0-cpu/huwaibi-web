-- ====================================
-- 002: نظام الأدوار الآمن (CRITICAL)
-- ====================================
-- هذا الملف ينشئ نظام الأدوار المنفصل والآمن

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

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء نظام الأدوار الآمن بنجاح';
  RAISE NOTICE '⚠️  لا تنسَ إضافة أول Super Admin بعد التطبيق!';
END $$;
