-- ====================================
-- 006: نظام التوظيف الكامل
-- ====================================
-- هذا الملف ينشئ جداول الوظائف وطلبات التوظيف

-- جدول الوظائف المتاحة
CREATE TABLE job_openings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 5 AND 200),
  department TEXT NOT NULL CHECK (length(department) <= 100),
  location TEXT NOT NULL CHECK (length(location) <= 200),
  employment_type employment_type DEFAULT 'full-time',
  description TEXT NOT NULL CHECK (length(description) >= 50),
  requirements TEXT NOT NULL CHECK (length(requirements) >= 20),
  responsibilities TEXT CHECK (length(responsibilities) <= 3000),
  salary_range_min DECIMAL(10,2) CHECK (salary_range_min IS NULL OR salary_range_min >= 0),
  salary_range_max DECIMAL(10,2) CHECK (
    salary_range_max IS NULL OR salary_range_max >= salary_range_min
  ),
  benefits TEXT[],
  experience_required_years INTEGER DEFAULT 0 CHECK (experience_required_years >= 0),
  education_required TEXT,
  is_active BOOLEAN DEFAULT true,
  deadline TIMESTAMPTZ,
  positions_available INTEGER DEFAULT 1 CHECK (positions_available > 0),
  views_count INTEGER DEFAULT 0 CHECK (views_count >= 0),
  applications_count INTEGER DEFAULT 0 CHECK (applications_count >= 0),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- فهارس للوظائف
CREATE INDEX idx_jobs_active ON job_openings(is_active);
CREATE INDEX idx_jobs_deadline ON job_openings(deadline);
CREATE INDEX idx_jobs_department ON job_openings(department);
CREATE INDEX idx_jobs_employment_type ON job_openings(employment_type);
CREATE INDEX idx_jobs_created ON job_openings(created_at DESC);

-- جدول طلبات التوظيف
CREATE TABLE job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES job_openings(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL CHECK (length(full_name) BETWEEN 3 AND 100),
  email TEXT NOT NULL CHECK (
    email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  ),
  phone TEXT NOT NULL CHECK (length(phone) BETWEEN 5 AND 20),
  address TEXT NOT NULL CHECK (length(address) BETWEEN 5 AND 300),
  date_of_birth DATE CHECK (
    date_of_birth < CURRENT_DATE AND date_of_birth > '1940-01-01'
  ),
  nationality TEXT CHECK (length(nationality) <= 50),
  experience_years INTEGER CHECK (experience_years >= 0 AND experience_years <= 60),
  education education_level NOT NULL,
  cv_url TEXT,
  cover_letter TEXT CHECK (length(cover_letter) <= 3000),
  portfolio_url TEXT,
  linkedin_url TEXT,
  expected_salary DECIMAL(10,2) CHECK (expected_salary IS NULL OR expected_salary >= 0),
  available_from DATE,
  status application_status DEFAULT 'new',
  admin_notes TEXT CHECK (length(admin_notes) <= 5000),
  rating INTEGER CHECK (rating IS NULL OR (rating BETWEEN 1 AND 5)),
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  ip_address INET
);

-- فهارس لطلبات التوظيف
CREATE INDEX idx_applications_job ON job_applications(job_id);
CREATE INDEX idx_applications_status ON job_applications(status);
CREATE INDEX idx_applications_email ON job_applications(email);
CREATE INDEX idx_applications_created ON job_applications(created_at DESC);
CREATE INDEX idx_applications_rating ON job_applications(rating) WHERE rating IS NOT NULL;

-- Triggers لتحديث updated_at
CREATE TRIGGER update_job_openings_updated_at 
  BEFORE UPDATE ON job_openings
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_job_applications_updated_at 
  BEFORE UPDATE ON job_applications
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger لتسجيل IP
CREATE TRIGGER set_application_ip 
  BEFORE INSERT ON job_applications
  FOR EACH ROW 
  EXECUTE FUNCTION set_ip_address();

-- دالة لتحديث عدد الطلبات تلقائياً
CREATE OR REPLACE FUNCTION update_applications_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.job_id IS NOT NULL THEN
    UPDATE job_openings
    SET applications_count = applications_count + 1
    WHERE id = NEW.job_id;
  ELSIF TG_OP = 'DELETE' AND OLD.job_id IS NOT NULL THEN
    UPDATE job_openings
    SET applications_count = GREATEST(0, applications_count - 1)
    WHERE id = OLD.job_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger لتحديث العداد
CREATE TRIGGER update_job_applications_count
  AFTER INSERT OR DELETE ON job_applications
  FOR EACH ROW 
  EXECUTE FUNCTION update_applications_count();

-- تفعيل RLS
ALTER TABLE job_openings ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;

-- سياسات الوظائف
CREATE POLICY "jobs_read_active"
  ON job_openings FOR SELECT
  TO anon, authenticated
  USING (is_active = true AND (deadline IS NULL OR deadline > now()));

CREATE POLICY "jobs_read_all_admin"
  ON job_openings FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "jobs_insert_admin"
  ON job_openings FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "jobs_update_admin"
  ON job_openings FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "jobs_delete_admin"
  ON job_openings FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));

-- سياسات طلبات التوظيف
CREATE POLICY "applications_insert_public"
  ON job_applications FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "applications_read_admin"
  ON job_applications FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "applications_update_admin"
  ON job_applications FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "applications_delete_super_admin"
  ON job_applications FOR DELETE
  TO authenticated
  USING (has_role(auth.uid(), 'super_admin'));

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء نظام التوظيف الكامل بنجاح';
END $$;
