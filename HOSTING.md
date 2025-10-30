# 🚀 دليل استضافة موقع HUWAIBI على Hostinger

## 📋 المتطلبات الأساسية
- حساب Hostinger نشط
- دومين مربوط بالاستضافة
- Node.js مثبت على جهازك المحلي (للبناء)

---

## 🔨 خطوات البناء والاستضافة

### 1️⃣ بناء المشروع محلياً

```bash
# تثبيت Dependencies
npm install

# بناء المشروع للإنتاج
npm run build
```

سيتم إنشاء مجلد `dist/` يحتوي على الملفات المحسّنة.

---

### 2️⃣ رفع الملفات إلى Hostinger

#### ✅ الطريقة 1: File Manager (الأسهل)

1. سجّل الدخول إلى **hPanel** (لوحة تحكم Hostinger)
2. اختر موقعك → **Files** → **File Manager**
3. افتح مجلد `public_html/`
4. احذف جميع الملفات الموجودة (index.html الافتراضي)
5. ارفع **محتويات** مجلد `dist/` (وليس المجلد نفسه!)

**⚠️ مهم جداً:** يجب أن تكون الملفات هكذا:
```
public_html/
├── index.html
├── .htaccess
├── 404.html
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── index-xxx.js
│   ├── index-xxx.css
│   └── ...
└── ...
```

#### ✅ الطريقة 2: FTP (للمتقدمين)

1. من hPanel → **Files** → **FTP Accounts**
2. أنشئ حساب FTP أو استخدم الحساب الافتراضي
3. استخدم FileZilla للاتصال:
   - Host: `ftp.yourdomain.com`
   - Username: من hPanel
   - Password: من hPanel
   - Port: `21`
4. ارفع محتويات `dist/` إلى `public_html/`

---

### 3️⃣ تفعيل SSL (HTTPS)

1. في hPanel → اذهب إلى **SSL**
2. اختر **Install SSL**
3. فعّل **Free SSL** (Let's Encrypt)
4. انتظر 5-10 دقائق حتى يتم التفعيل

الملف `.htaccess` سيقوم بإعادة توجيه جميع الروابط HTTP إلى HTTPS تلقائياً.

---

### 4️⃣ تحسينات الأداء (اختياري)

#### تفعيل LiteSpeed Cache:
1. hPanel → **Website** → **Speed**
2. فعّل **LiteSpeed Cache**
3. استخدم الإعدادات الافتراضية

#### تفعيل CDN:
1. hPanel → **Website** → **CDN**
2. فعّل CDN إن كان متاحاً في خطتك

---

### 5️⃣ اختبار الموقع

✅ افتح موقعك: `https://yourdomain.com`

**اختبر الوظائف التالية:**
- ✅ الصفحة الرئيسية تحمل بشكل صحيح
- ✅ التنقل السلس (smooth scroll) بين الأقسام يعمل
- ✅ نموذج الاتصال يرسل البيانات إلى Supabase
- ✅ لوحة التحكم `/admin` تعمل
- ✅ تسجيل الدخول في لوحة التحكم يعمل
- ✅ عرض الخدمات من قاعدة البيانات
- ✅ رفع الصور في Job Applications يعمل
- ✅ الوضع الليلي/النهاري يعمل
- ✅ جميع الروابط تعمل (بدون 404 errors)

---

### 6️⃣ التحقق من Supabase

الموقع متصل بـ Supabase Cloud. تأكد من:
1. ✅ الـ API Keys موجودة في `src/integrations/supabase/client.ts`
2. ✅ قاعدة البيانات تعمل
3. ✅ RLS Policies مفعلة بشكل صحيح
4. ✅ Storage Bucket `applications` موجود

---

## 🔧 استكشاف الأخطاء

### ❌ المشكلة: صفحة بيضاء (Blank Page)
**الحل:**
1. افتح Console (F12) وابحث عن أخطاء JavaScript
2. تأكد من رفع جميع ملفات `dist/` بشكل صحيح
3. تأكد من أن `index.html` موجود في `public_html/` مباشرة

---

### ❌ المشكلة: CSS/الصور لا تظهر
**الحل:**
1. تأكد من رفع مجلد `assets/` كاملاً
2. افتح Network Tab (F12) وابحث عن طلبات فاشلة
3. تأكد من أن الملفات موجودة في `public_html/assets/`

---

### ❌ المشكلة: React Router لا يعمل (404 errors)
**الحل:**
1. تأكد من أن `.htaccess` موجود في `public_html/`
2. تأكد من أن `mod_rewrite` مفعّل (عادةً مفعّل افتراضياً)
3. تأكد من أن `.htaccess` يحتوي على `RewriteEngine On`

---

### ❌ المشكلة: Supabase لا يعمل
**الحل:**
1. تأكد من صحة الـ API Keys في `src/integrations/supabase/client.ts`
2. افتح Network Tab وابحث عن طلبات Supabase الفاشلة
3. تحقق من CORS settings في Supabase Dashboard

---

### ❌ المشكلة: لوحة التحكم لا تعمل
**الحل:**
1. تأكد من أن `.htaccess` يحتوي على `RewriteRule`
2. اختبر الوصول المباشر: `https://yourdomain.com/admin`
3. تأكد من تسجيل الدخول بحساب صحيح

---

### ❌ المشكلة: الصور لا ترفع في Job Applications
**الحل:**
1. تأكد من أن Storage Bucket `applications` موجود
2. تحقق من RLS Policies للـ Storage
3. تأكد من أن الـ MIME types مسموح بها

---

## 📁 الملفات المهمة

| الملف | الوظيفة |
|------|---------|
| `.htaccess` | إعادة توجيه روابط SPA + تفعيل HTTPS + Compression |
| `404.html` | صفحة خطأ مخصصة مع إعادة توجيه تلقائية |
| `robots.txt` | تعليمات محركات البحث (منع فهرسة /admin) |
| `sitemap.xml` | خريطة الموقع لمحركات البحث |
| `index.html` | الصفحة الرئيسية مع SEO meta tags |

---

## 🎯 قائمة التحقق النهائية

✅ بناء المشروع بنجاح: `npm run build`  
✅ رفع محتويات `dist/` إلى `public_html/`  
✅ `.htaccess` موجود ويعمل  
✅ SSL مفعّل (HTTPS يعمل)  
✅ جميع الروابط تعمل بدون 404  
✅ Supabase يعمل بشكل صحيح  
✅ نموذج الاتصال يرسل البيانات  
✅ لوحة التحكم تعمل  
✅ رفع الصور يعمل  
✅ Smooth scroll يعمل  
✅ الوضع الليلي/النهاري يعمل  

---

## 🔄 تحديث الموقع لاحقاً

عند إجراء تعديلات على الموقع:

```bash
# 1. أجرِ التعديلات
# 2. أعد البناء
npm run build

# 3. ارفع محتويات dist/ الجديدة
```

⚠️ **ملاحظة:** احذف الملفات القديمة من `public_html/assets/` قبل رفع الملفات الجديدة لتجنب التعارضات.

---

## 📞 الدعم

- **Hostinger Support:** https://www.hostinger.com/support
- **Supabase Docs:** https://supabase.com/docs
- **React Router Docs:** https://reactrouter.com/

---

## ✅ النتيجة النهائية

موقعك الآن:
- 🚀 سريع ومُحسّن
- 🔒 آمن مع HTTPS
- 📱 متجاوب مع جميع الأجهزة
- 🎨 تصميم احترافي RTL/LTR
- 🗄️ متصل بـ Supabase
- 🔍 محسّن لمحركات البحث (SEO)

**موقعك متاح على:** `https://yourdomain.com` 🎉
