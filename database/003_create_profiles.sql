-- ====================================
-- 003: جدول الملفات الشخصية (Profiles)
-- ====================================
-- هذا الملف ينشئ جدول الملفات الشخصية للمستخدمين

-- جدول الملفات الشخصية
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (length(full_name) BETWEEN 2 AND 100),
  avatar_url TEXT,
  phone TEXT CHECK (length(phone) <= 20),
  bio TEXT CHECK (length(bio) <= 500),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- فهرس للبحث
CREATE INDEX idx_profiles_full_name ON profiles(full_name);

-- دالة لتحديث updated_at تلقائياً
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger لتحديث updated_at
CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON profiles
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- دالة لإنشاء ملف شخصي تلقائياً عند إنشاء مستخدم جديد
CREATE OR REPLACE FUNCTION create_profile_for_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- تسجيل الخطأ ومتابعة
    RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- Trigger لإنشاء ملف شخصي تلقائياً
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION create_profile_for_user();

-- تفعيل RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- سياسة: المستخدمون يقرأون ملفاتهم فقط
CREATE POLICY "profiles_read_own"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    id = auth.uid() OR is_admin(auth.uid())
  );

-- سياسة: المستخدمون يعدلون ملفاتهم فقط
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- سياسة: لا يمكن الحذف إلا من Super Admin
CREATE POLICY "profiles_delete_super_admin"
  ON profiles FOR DELETE
  TO authenticated
  USING (
    has_role(auth.uid(), 'super_admin')
  );

-- إنشاء ملفات شخصية للمستخدمين الموجودين
INSERT INTO profiles (id, full_name)
SELECT 
  id,
  COALESCE(
    raw_user_meta_data->>'full_name',
    raw_user_meta_data->>'name',
    split_part(email, '@', 1)
  )
FROM auth.users
WHERE NOT EXISTS (
  SELECT 1 FROM profiles WHERE profiles.id = auth.users.id
);

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء جدول الملفات الشخصية بنجاح';
END $$;
