# 🗄️ دليل تطبيق ترحيلات قاعدة البيانات الجديدة

## ⚠️ تحذير مهم جداً
قبل تطبيق هذه الترحيلات، **يجب** عمل نسخة احتياطية كاملة من قاعدة البيانات الحالية!

## 📋 ترتيب التنفيذ

يجب تطبيق الملفات بالترتيب التالي **بالضبط**:

1. ✅ `001_create_enums.sql` - إنشاء أنواع البيانات
2. ✅ `002_create_roles_system.sql` - نظام الأدوار الآمن (CRITICAL)
3. ✅ `003_create_profiles.sql` - الملفات الشخصية
4. ✅ `004_create_services.sql` - جدول الخدمات
5. ✅ `005_create_contact_system.sql` - نظام التواصل
6. ✅ `006_create_jobs_system.sql` - نظام التوظيف
7. ✅ `007_create_transformations.sql` - المشاريع المميزة
8. ✅ `008_create_media_system.sql` - نظام الملفات
9. ✅ `009_create_settings_and_logs.sql` - الإعدادات والسجلات
10. ✅ `010_setup_rls_policies.sql` - سياسات الأمان

## 🚀 كيفية التطبيق

### الطريقة 1: عبر Supabase Dashboard (موصى بها)

1. افتح مشروعك في Supabase Dashboard
2. اذهب إلى **SQL Editor**
3. افتح كل ملف SQL بالترتيب
4. انسخ المحتوى والصقه في محرر SQL
5. اضغط **Run** (تشغيل)
6. تأكد من عدم وجود أخطاء قبل الانتقال للملف التالي

### الطريقة 2: عبر Supabase CLI

```bash
# تأكد من تسجيل الدخول
supabase login

# ربط المشروع
supabase link --project-ref sgdiovliispdsnzqdics

# تطبيق جميع الترحيلات
supabase db push

# أو تطبيق ملف واحد
supabase db execute -f database/001_create_enums.sql
```

## 🔐 بعد التطبيق: إنشاء أول مسؤول

بعد تطبيق جميع الترحيلات، يجب عليك:

1. إنشاء مستخدم في Supabase Auth (عبر Dashboard → Authentication → Users)
2. نسخ الـ User ID
3. تشغيل هذا الأمر SQL:

```sql
INSERT INTO user_roles (user_id, role)
VALUES ('[YOUR_USER_ID_HERE]', 'super_admin');
```

## ✅ التحقق من النجاح

بعد تطبيق جميع الترحيلات، تحقق من:

```sql
-- التحقق من الجداول
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- التحقق من RLS
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- التحقق من السياسات
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public';

-- التحقق من الدوال
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public'
ORDER BY routine_name;
```

## 🔄 التراجع (Rollback)

إذا حدثت مشكلة، يمكنك:

1. استعادة النسخة الاحتياطية
2. أو تشغيل `000_rollback.sql` لحذف جميع التغييرات

## 📞 الدعم

إذا واجهت أي مشاكل:
- تحقق من Logs في Supabase Dashboard
- تأكد من تطبيق الملفات بالترتيب الصحيح
- راجع رسائل الخطأ بعناية
