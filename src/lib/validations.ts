/**
 * Zod Validation Schemas
 * جميع schemas للتحقق من المدخلات في الموقع
 */

import { z } from 'zod';

// ====================================
// رسائل الاتصال (Contact Messages)
// ====================================
export const contactMessageSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "الاسم يجب أن يكون حرفين على الأقل")
    .max(100, "الاسم طويل جداً (الحد الأقصى 100 حرف)"),
  
  email: z.string()
    .trim()
    .email("البريد الإلكتروني غير صحيح")
    .max(255, "البريد الإلكتروني طويل جداً"),
  
  phone: z.string()
    .trim()
    .max(20, "رقم الهاتف طويل جداً")
    .optional()
    .or(z.literal('')),
  
  service_interest: z.string()
    .trim()
    .max(100, "اسم الخدمة طويل جداً")
    .optional()
    .or(z.literal('')),
  
  message: z.string()
    .trim()
    .min(10, "الرسالة قصيرة جداً (10 أحرف على الأقل)")
    .max(2000, "الرسالة طويلة جداً (الحد الأقصى 2000 حرف)")
});

export type ContactMessage = z.infer<typeof contactMessageSchema>;

// ====================================
// طلبات التوظيف (Job Applications)
// ====================================
export const jobApplicationSchema = z.object({
  job_id: z.string()
    .uuid("معرف الوظيفة غير صحيح")
    .optional(),
  
  full_name: z.string()
    .trim()
    .min(3, "الاسم يجب أن يكون 3 أحرف على الأقل")
    .max(100, "الاسم طويل جداً"),
  
  email: z.string()
    .trim()
    .email("البريد الإلكتروني غير صحيح")
    .max(255),
  
  phone: z.string()
    .trim()
    .min(5, "رقم الهاتف قصير جداً")
    .max(20, "رقم الهاتف طويل جداً"),
  
  address: z.string()
    .trim()
    .min(5, "العنوان قصير جداً")
    .max(300, "العنوان طويل جداً"),
  
  date_of_birth: z.string()
    .optional()
    .or(z.literal('')),
  
  nationality: z.string()
    .trim()
    .max(50, "الجنسية طويلة جداً")
    .optional()
    .or(z.literal('')),
  
  experience_years: z.number()
    .int("سنوات الخبرة يجب أن تكون رقماً صحيحاً")
    .min(0, "سنوات الخبرة لا يمكن أن تكون سالبة")
    .max(60, "سنوات الخبرة غير منطقية")
    .optional(),
  
  education: z.enum([
    'high-school',
    'diploma',
    'bachelor',
    'master',
    'phd',
    'other'
  ], {
    errorMap: () => ({ message: "المؤهل العلمي غير صحيح" })
  }),
  
  cv_url: z.string()
    .url("رابط السيرة الذاتية غير صحيح")
    .optional()
    .or(z.literal('')),
  
  cover_letter: z.string()
    .trim()
    .max(3000, "رسالة التقديم طويلة جداً (الحد الأقصى 3000 حرف)")
    .optional()
    .or(z.literal('')),
  
  portfolio_url: z.string()
    .url("رابط معرض الأعمال غير صحيح")
    .optional()
    .or(z.literal('')),
  
  linkedin_url: z.string()
    .url("رابط LinkedIn غير صحيح")
    .optional()
    .or(z.literal('')),
  
  expected_salary: z.number()
    .min(0, "الراتب المتوقع لا يمكن أن يكون سالباً")
    .optional(),
  
  available_from: z.string()
    .optional()
    .or(z.literal(''))
});

export type JobApplication = z.infer<typeof jobApplicationSchema>;

// ====================================
// الخدمات (Services)
// ====================================
export const serviceSchema = z.object({
  title: z.string()
    .trim()
    .min(5, "العنوان قصير جداً (5 أحرف على الأقل)")
    .max(200, "العنوان طويل جداً"),
  
  slug: z.string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "الـ slug يجب أن يحتوي على أحرف صغيرة وأرقام وشرطات فقط")
    .optional(),
  
  short_description: z.string()
    .trim()
    .max(200, "الوصف المختصر طويل جداً"),
  
  description: z.string()
    .trim()
    .min(20, "الوصف قصير جداً")
    .max(2000, "الوصف طويل جداً"),
  
  category: z.enum([
    'office',
    'home',
    'windows',
    'eco',
    'specialty'
  ], {
    errorMap: () => ({ message: "الفئة غير صحيحة" })
  }),
  
  price_from: z.number()
    .min(0, "السعر لا يمكن أن يكون سالباً")
    .optional(),
  
  price_to: z.number()
    .min(0, "السعر لا يمكن أن يكون سالباً")
    .optional(),
  
  duration_minutes: z.number()
    .int("المدة يجب أن تكون رقماً صحيحاً")
    .min(1, "المدة يجب أن تكون أكبر من صفر")
    .optional(),
  
  features: z.array(z.string()).optional(),
  
  image_url: z.string()
    .url("رابط الصورة غير صحيح")
    .optional()
    .or(z.literal('')),
  
  is_active: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  sort_order: z.number().int().min(0).optional(),
  
  meta_title: z.string()
    .max(60, "عنوان SEO طويل جداً (الحد الأقصى 60 حرف)")
    .optional()
    .or(z.literal('')),
  
  meta_description: z.string()
    .max(160, "وصف SEO طويل جداً (الحد الأقصى 160 حرف)")
    .optional()
    .or(z.literal(''))
}).refine(
  (data) => {
    if (data.price_from && data.price_to) {
      return data.price_to >= data.price_from;
    }
    return true;
  },
  {
    message: "السعر النهائي يجب أن يكون أكبر من أو يساوي السعر الابتدائي",
    path: ["price_to"]
  }
);

export type Service = z.infer<typeof serviceSchema>;

// ====================================
// المشاريع المميزة (Transformations)
// ====================================
export const transformationSchema = z.object({
  title: z.string()
    .trim()
    .min(5, "العنوان قصير جداً")
    .max(200, "العنوان طويل جداً"),
  
  description: z.string()
    .trim()
    .max(1000, "الوصف طويل جداً")
    .optional()
    .or(z.literal('')),
  
  before_image: z.string()
    .min(1, "صورة قبل التنظيف مطلوبة"),
  
  after_image: z.string()
    .min(1, "صورة بعد التنظيف مطلوبة"),
  
  location: z.string()
    .trim()
    .max(200, "الموقع طويل جداً")
    .optional()
    .or(z.literal('')),
  
  project_date: z.string()
    .optional()
    .or(z.literal('')),
  
  service_type: z.string()
    .trim()
    .max(100)
    .optional()
    .or(z.literal('')),
  
  duration_days: z.number()
    .int()
    .min(1, "المدة يجب أن تكون أكبر من صفر")
    .optional(),
  
  team_size: z.number()
    .int()
    .min(1, "حجم الفريق يجب أن يكون أكبر من صفر")
    .optional(),
  
  client_name: z.string()
    .trim()
    .max(150)
    .optional()
    .or(z.literal('')),
  
  testimonial: z.string()
    .trim()
    .max(1000, "الشهادة طويلة جداً")
    .optional()
    .or(z.literal('')),
  
  is_active: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  sort_order: z.number().int().min(0).optional()
});

export type Transformation = z.infer<typeof transformationSchema>;

// ====================================
// الوظائف (Job Openings)
// ====================================
export const jobOpeningSchema = z.object({
  title: z.string()
    .trim()
    .min(5, "العنوان قصير جداً")
    .max(200, "العنوان طويل جداً"),
  
  department: z.string()
    .trim()
    .max(100, "القسم طويل جداً"),
  
  location: z.string()
    .trim()
    .max(200, "الموقع طويل جداً"),
  
  employment_type: z.enum([
    'full-time',
    'part-time',
    'contract',
    'temporary',
    'internship'
  ]).optional(),
  
  description: z.string()
    .trim()
    .min(50, "الوصف قصير جداً"),
  
  requirements: z.string()
    .trim()
    .min(20, "المتطلبات قصيرة جداً"),
  
  responsibilities: z.string()
    .trim()
    .optional()
    .or(z.literal('')),
  
  salary_range_min: z.number()
    .min(0)
    .optional(),
  
  salary_range_max: z.number()
    .min(0)
    .optional(),
  
  experience_required_years: z.number()
    .int()
    .min(0)
    .optional(),
  
  is_active: z.boolean().optional(),
  
  deadline: z.string()
    .optional()
    .or(z.literal('')),
  
  positions_available: z.number()
    .int()
    .min(1)
    .optional()
}).refine(
  (data) => {
    if (data.salary_range_min && data.salary_range_max) {
      return data.salary_range_max >= data.salary_range_min;
    }
    return true;
  },
  {
    message: "الحد الأقصى للراتب يجب أن يكون أكبر من أو يساوي الحد الأدنى",
    path: ["salary_range_max"]
  }
);

export type JobOpening = z.infer<typeof jobOpeningSchema>;

// ====================================
// إعدادات الشركة (Company Settings)
// ====================================
export const companySettingSchema = z.object({
  key: z.string()
    .trim()
    .regex(/^[a-z0-9_]+$/, "المفتاح يجب أن يحتوي على أحرف صغيرة وأرقام وشرطات سفلية فقط")
    .max(100),
  
  value: z.string()
    .trim(),
  
  data_type: z.enum(['string', 'number', 'boolean', 'json', 'array']).optional(),
  
  category: z.enum(['general', 'contact', 'social', 'seo', 'business', 'integrations']).optional(),
  
  description: z.string()
    .trim()
    .max(300)
    .optional()
    .or(z.literal('')),
  
  is_public: z.boolean().optional()
});

export type CompanySetting = z.infer<typeof companySettingSchema>;
