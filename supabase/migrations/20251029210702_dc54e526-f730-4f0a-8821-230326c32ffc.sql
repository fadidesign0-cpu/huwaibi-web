-- إضافة إعداد Kill Switch للتحكم بتفعيل/تعطيل الموقع عن بعد
INSERT INTO company_settings (key, value) 
VALUES ('site_active', 'true')
ON CONFLICT (key) DO NOTHING;