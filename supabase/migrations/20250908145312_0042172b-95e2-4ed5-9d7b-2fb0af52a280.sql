-- إنشاء جداول قاعدة البيانات

-- جدول الخدمات
CREATE TABLE public.services (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    short_description TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT,
    price TEXT,
    duration TEXT,
    features TEXT[],
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- جدول المشاريع المميزة
CREATE TABLE public.transformations (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    before_image TEXT NOT NULL,
    after_image TEXT NOT NULL,
    project_date DATE,
    location TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- جدول الوظائف المتاحة
CREATE TABLE public.job_openings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    department TEXT NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT NOT NULL,
    location TEXT NOT NULL,
    employment_type TEXT NOT NULL DEFAULT 'full-time',
    salary_range TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- جدول طلبات التوظيف
CREATE TABLE public.job_applications (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    job_id UUID REFERENCES public.job_openings(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    experience_years INTEGER DEFAULT 0,
    education TEXT NOT NULL,
    cv_url TEXT,
    cover_letter TEXT,
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'accepted', 'rejected', 'interviewed')),
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- جدول رسائل الاتصال
CREATE TABLE public.contact_messages (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    service TEXT,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'responded', 'closed')),
    admin_response TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- جدول إعدادات الشركة
CREATE TABLE public.company_settings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- جدول الملفات المرفوعة
CREATE TABLE public.media_files (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    folder TEXT DEFAULT 'general',
    url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- جدول ملفات التعريف للمدراء
CREATE TABLE public.admin_profiles (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT DEFAULT 'admin',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- تفعيل Row Level Security
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transformations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_openings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

-- سياسات الأمان للخدمات (يمكن للجميع القراءة، المدراء فقط يمكنهم التعديل)
CREATE POLICY "Services are viewable by everyone" ON public.services FOR SELECT USING (true);
CREATE POLICY "Only admins can manage services" ON public.services FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid())
);

-- سياسات الأمان للمشاريع
CREATE POLICY "Transformations are viewable by everyone" ON public.transformations FOR SELECT USING (true);
CREATE POLICY "Only admins can manage transformations" ON public.transformations FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid())
);

-- سياسات الأمان للوظائف
CREATE POLICY "Job openings are viewable by everyone" ON public.job_openings FOR SELECT USING (is_active = true);
CREATE POLICY "Only admins can manage job openings" ON public.job_openings FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid())
);

-- سياسات الأمان لطلبات التوظيف
CREATE POLICY "Anyone can submit job applications" ON public.job_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Only admins can view and manage applications" ON public.job_applications FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid())
);

-- سياسات الأمان لرسائل الاتصال
CREATE POLICY "Anyone can submit contact messages" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Only admins can view and manage messages" ON public.contact_messages FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid())
);

-- سياسات الأمان لإعدادات الشركة
CREATE POLICY "Settings are viewable by everyone" ON public.company_settings FOR SELECT USING (true);
CREATE POLICY "Only admins can manage settings" ON public.company_settings FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid())
);

-- سياسات الأمان للملفات
CREATE POLICY "Media files are viewable by everyone" ON public.media_files FOR SELECT USING (true);
CREATE POLICY "Only admins can manage media files" ON public.media_files FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid())
);

-- سياسات الأمان لملفات المدراء
CREATE POLICY "Admins can view their own profile" ON public.admin_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can update their own profile" ON public.admin_profiles FOR UPDATE USING (auth.uid() = user_id);

-- إنشاء دالة لتحديث updated_at تلقائياً
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- إضافة triggers لتحديث updated_at
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_job_openings_updated_at BEFORE UPDATE ON public.job_openings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_job_applications_updated_at BEFORE UPDATE ON public.job_applications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_contact_messages_updated_at BEFORE UPDATE ON public.contact_messages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_company_settings_updated_at BEFORE UPDATE ON public.company_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_admin_profiles_updated_at BEFORE UPDATE ON public.admin_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- إدراج البيانات التجريبية للخدمات
INSERT INTO public.services (title, slug, short_description, description, category, price, duration, features) VALUES 
('تنظيف المكاتب التجارية', 'office-cleaning', 'خدمات تنظيف شاملة للمكاتب والمباني التجارية', 'نوفر خدمات تنظيف مكاتب احترافية تشمل تنظيف الأرضيات والنوافذ والأثاث وتعقيم المساحات. فريقنا المدرب يستخدم أحدث المعدات والمنتجات الآمنة.', 'office', '150-300€', '2-4 ساعات', ARRAY['تنظيف شامل', 'تعقيم', 'منتجات آمنة']),
('تنظيف المنازل', 'home-cleaning', 'تنظيف منزلك بأعلى معايير الجودة', 'خدمة تنظيف منازل شاملة تتضمن جميع الغرف والحمامات والمطبخ. نستخدم منتجات صديقة للبيئة وآمنة للأطفال والحيوانات الأليفة.', 'home', '80-200€', '3-6 ساعات', ARRAY['تنظيف عميق', 'منتجات طبيعية', 'مرونة في المواعيد']),
('تنظيف النوافذ والواجهات', 'window-cleaning', 'نوافذ لامعة وواجهات نظيفة', 'تنظيف احترافي للنوافذ والواجهات الزجاجية باستخدام تقنيات متطورة تضمن نتائج مثالية بدون خدوش أو بقايا.', 'windows', '50-150€', '1-3 ساعات', ARRAY['بدون خدوش', 'معدات احترافية', 'ضمان الجودة']),
('التنظيف البيئي', 'eco-cleaning', 'تنظيف صديق للبيئة ومستدام', 'خدمات تنظيف تستخدم منتجات طبيعية 100% وطرق صديقة للبيئة. حافظ على صحة أسرتك والبيئة مع خدماتنا الخضراء.', 'eco', '100-250€', '2-5 ساعات', ARRAY['منتجات طبيعية', 'صديق للبيئة', 'آمن للعائلة']);

-- إدراج البيانات التجريبية للوظائف
INSERT INTO public.job_openings (title, department, description, requirements, location, employment_type, salary_range) VALUES 
('عامل تنظيف - دوام كامل', 'العمليات', 'نبحث عن عامل تنظيف محترف للانضمام إلى فريقنا. المرشح المثالي يجب أن يكون لديه خبرة في التنظيف التجاري ومهارات جيدة في خدمة العملاء.', 'خبرة سنتين على الأقل في التنظيف، رخصة قيادة سارية، إتقان الألمانية الأساسية، القدرة على العمل في فريق', 'برلين، ألمانيا', 'full-time', '€2,200 - €2,800'),
('مشرف فريق التنظيف', 'الإدارة', 'منصب إشرافي لقيادة فريق من عمال التنظيف وضمان تقديم أعلى مستويات الجودة في الخدمة.', 'خبرة 3 سنوات في الإشراف، مهارات قيادية قوية، إتقان الألمانية والإنجليزية، خبرة في إدارة الجودة', 'برلين، ألمانيا', 'full-time', '€3,000 - €3,500'),
('عامل تنظيف - دوام جزئي', 'العمليات', 'فرصة مرنة للعمل بدوام جزئي في تنظيف المكاتب والمنازل. مثالي للطلاب أو من يبحث عن دخل إضافي.', 'مرونة في أوقات العمل، خبرة أساسية في التنظيف، إتقان الألمانية الأساسية', 'برلين، ألمانيا', 'part-time', '€12 - €15/ساعة');

-- إدراج إعدادات الشركة الافتراضية
INSERT INTO public.company_settings (key, value) VALUES 
('company_name', 'Gluwabiy Reinigung'),
('company_email', 'info@gluwabiy.de'),
('company_phone', '+49 30 12345678'),
('company_address', 'برلين، ألمانيا'),
('working_hours', 'الاثنين - الجمعة: 8:00 - 18:00، السبت: 9:00 - 14:00'),
('hero_title', 'خدمات تنظيف احترافية في برلين'),
('hero_subtitle', 'نحن نقدم أفضل خدمات التنظيف للمنازل والمكاتب باستخدام أحدث التقنيات والمنتجات الآمنة'),
('facebook_url', 'https://facebook.com/gluwabiy'),
('instagram_url', 'https://instagram.com/gluwabiy'),
('linkedin_url', 'https://linkedin.com/company/gluwabiy');