-- ====================================
-- 005: نظام رسائل الاتصال
-- ====================================
-- هذا الملف ينشئ جدول رسائل الاتصال مع جميع القيود

-- جدول رسائل الاتصال
CREATE TABLE contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 100),
  email TEXT NOT NULL CHECK (
    email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  ),
  phone TEXT CHECK (length(phone) <= 20),
  service_interest TEXT CHECK (length(service_interest) <= 100),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 10 AND 2000),
  status contact_status DEFAULT 'new',
  priority priority_level DEFAULT 'normal',
  admin_response TEXT CHECK (length(admin_response) <= 5000),
  responded_by UUID REFERENCES auth.users(id),
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  ip_address INET,
  user_agent TEXT,
  
  -- قيود إضافية
  CONSTRAINT valid_response CHECK (
    (admin_response IS NULL AND responded_by IS NULL AND responded_at IS NULL) OR
    (admin_response IS NOT NULL AND responded_by IS NOT NULL AND responded_at IS NOT NULL)
  )
);

-- فهارس للأداء
CREATE INDEX idx_contact_status ON contact_messages(status);
CREATE INDEX idx_contact_priority ON contact_messages(priority);
CREATE INDEX idx_contact_created ON contact_messages(created_at DESC);
CREATE INDEX idx_contact_email ON contact_messages(email);

-- Trigger لتحديث updated_at
CREATE TRIGGER update_contact_messages_updated_at 
  BEFORE UPDATE ON contact_messages
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- دالة لتسجيل IP تلقائياً
CREATE OR REPLACE FUNCTION set_ip_address()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ip_address IS NULL THEN
    NEW.ip_address := inet_client_addr();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger لتسجيل IP
CREATE TRIGGER set_contact_ip 
  BEFORE INSERT ON contact_messages
  FOR EACH ROW 
  EXECUTE FUNCTION set_ip_address();

-- تفعيل RLS
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- سياسة: الجميع يمكنهم الإرسال
CREATE POLICY "contact_insert_public"
  ON contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- سياسة: المسؤولون فقط يقرأون
CREATE POLICY "contact_read_admin"
  ON contact_messages FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

-- سياسة: المسؤولون فقط يعدلون
CREATE POLICY "contact_update_admin"
  ON contact_messages FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- سياسة: Super Admin فقط يحذف
CREATE POLICY "contact_delete_super_admin"
  ON contact_messages FOR DELETE
  TO authenticated
  USING (has_role(auth.uid(), 'super_admin'));

-- رسالة النجاح
DO $$
BEGIN
  RAISE NOTICE '✅ تم إنشاء نظام رسائل الاتصال بنجاح';
END $$;
