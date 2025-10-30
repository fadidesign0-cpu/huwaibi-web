/**
 * Database API Helper Functions
 * دوال مساعدة لاستدعاءات قاعدة البيانات مع معالجة الأخطاء
 */

import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

// Types
type Tables = Database['public']['Tables'];
type Service = Tables['services']['Row'];
type ContactMessage = Tables['contact_messages']['Row'];
type JobOpening = Tables['job_openings']['Row'];
type JobApplication = Tables['job_applications']['Row'];
type Transformation = Tables['transformations']['Row'];
type MediaFile = Tables['media_files']['Row'];
type CompanySetting = Tables['company_settings']['Row'];

// ====================================
// معالجة الأخطاء الموحدة
// ====================================
export class DatabaseError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'DatabaseError';
  }
}

function handleDatabaseError(error: any): never {
  console.error('Database Error:', error);
  
  if (error.code === 'PGRST301') {
    throw new DatabaseError('غير مصرح لك بإجراء هذه العملية', error.code, error);
  }
  
  if (error.code === '23505') {
    throw new DatabaseError('هذا السجل موجود بالفعل', error.code, error);
  }
  
  if (error.code === '23503') {
    throw new DatabaseError('لا يمكن حذف هذا السجل لأنه مرتبط بسجلات أخرى', error.code, error);
  }
  
  throw new DatabaseError(
    error.message || 'حدث خطأ في قاعدة البيانات',
    error.code,
    error
  );
}

// ====================================
// Services API
// ====================================
export const servicesApi = {
  async getAll(activeOnly = true) {
    const query = supabase
      .from('services')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    
    if (activeOnly) {
      query.eq('is_active', true);
    }
    
    const { data, error } = await query;
    if (error) handleDatabaseError(error);
    return data as Service[];
  },

  async getBySlug(slug: string) {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();
    
    if (error) handleDatabaseError(error);
    return data as Service;
  },

  async create(service: any) {
    const { data, error } = await supabase
      .from('services')
      .insert([service])
      .select()
      .single();
    
    if (error) handleDatabaseError(error);
    return data;
  },

  async update(id: string, service: any) {
    const { data, error } = await supabase
      .from('services')
      .update(service)
      .eq('id', id)
      .select()
      .single();
    
    if (error) handleDatabaseError(error);
    return data;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', id);
    
    if (error) handleDatabaseError(error);
  }
};

// ====================================
// Contact Messages API
// ====================================
export const contactApi = {
  async create(message: any) {
    const { data, error } = await supabase
      .from('contact_messages')
      .insert([message])
      .select()
      .single();
    
    if (error) handleDatabaseError(error);
    return data;
  },

  async getAll(status?: string) {
    const query = supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (status) {
      query.eq('status', status);
    }
    
    const { data, error } = await query;
    if (error) handleDatabaseError(error);
    return data as ContactMessage[];
  },

  async updateStatus(id: string, status: string, response?: string) {
    const updates: any = { status };
    
    if (response) {
      updates.admin_response = response;
    }
    
    const { data, error } = await supabase
      .from('contact_messages')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) handleDatabaseError(error);
    return data as ContactMessage;
  }
};

// ====================================
// Jobs API
// ====================================
export const jobsApi = {
  async getAllOpenings(activeOnly = true) {
    const query = supabase
      .from('job_openings')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (activeOnly) {
      query.eq('is_active', true);
    }
    
    const { data, error } = await query;
    if (error) handleDatabaseError(error);
    return data as JobOpening[];
  },

  async createOpening(job: any) {
    const { data, error } = await supabase
      .from('job_openings')
      .insert([job])
      .select()
      .single();
    
    if (error) handleDatabaseError(error);
    return data;
  },

  async submitApplication(application: any) {
    const { data, error } = await supabase
      .from('job_applications')
      .insert([application])
      .select()
      .single();
    
    if (error) handleDatabaseError(error);
    return data;
  },

  async getAllApplications(jobId?: string) {
    const query = supabase
      .from('job_applications')
      .select('*, job_openings(*)')
      .order('created_at', { ascending: false });
    
    if (jobId) {
      query.eq('job_id', jobId);
    }
    
    const { data, error } = await query;
    if (error) handleDatabaseError(error);
    return data;
  },

  async updateApplicationStatus(id: string, status: string, notes?: string) {
    const updates: Partial<JobApplication> = { status };
    
    if (notes) {
      updates.admin_notes = notes;
    }
    
    const { data, error } = await supabase
      .from('job_applications')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) handleDatabaseError(error);
    return data as JobApplication;
  }
};

// ====================================
// Transformations API
// ====================================
export const transformationsApi = {
  async getAll(activeOnly = true) {
    const query = supabase
      .from('transformations')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    
    if (activeOnly) {
      query.eq('is_active', true);
    }
    
    const { data, error } = await query;
    if (error) handleDatabaseError(error);
    return data as Transformation[];
  },

  async create(transformation: any) {
    const { data, error } = await supabase
      .from('transformations')
      .insert([transformation])
      .select()
      .single();
    
    if (error) handleDatabaseError(error);
    return data;
  },

  async update(id: string, transformation: any) {
    const { data, error } = await supabase
      .from('transformations')
      .update(transformation)
      .eq('id', id)
      .select()
      .single();
    
    if (error) handleDatabaseError(error);
    return data;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('transformations')
      .delete()
      .eq('id', id);
    
    if (error) handleDatabaseError(error);
  }
};

// ====================================
// Settings API
// ====================================
export const settingsApi = {
  async getAll(publicOnly = true): Promise<CompanySetting[]> {
    const query = publicOnly
      // @ts-ignore
      ? supabase.from('company_settings').select('*').eq('is_public', true)
      // @ts-ignore
      : supabase.from('company_settings').select('*');
    
    const { data, error } = await query;
    if (error) handleDatabaseError(error);
    return (data || []) as CompanySetting[];
  },

  async getByKey(key: string): Promise<CompanySetting | null> {
    // @ts-ignore - Supabase types causing deep instantiation issue
    const query = supabase
      .from('company_settings')
      .select('*')
      .eq('key', key)
      .maybeSingle();
    
    const { data, error } = await query;
    if (error) handleDatabaseError(error);
    return data as CompanySetting | null;
  },

  async upsert(setting: any): Promise<CompanySetting> {
    // @ts-ignore - Supabase types causing deep instantiation issue
    const query = supabase
      .from('company_settings')
      .upsert([setting])
      .select()
      .single();
    
    const { data, error } = await query;
    if (error) handleDatabaseError(error);
    return data as CompanySetting;
  }
};

// ====================================
// Dashboard Stats (سيعمل بعد تطبيق الترحيلات)
// ====================================
export async function getDashboardStats(): Promise<any> {
  try {
    // @ts-ignore - Function will be available after migrations
    const { data, error } = await supabase.rpc('get_dashboard_stats');
    if (error) throw error;
    return data;
  } catch (error) {
    console.warn('Dashboard stats function not yet available');
    return null;
  }
}

// ====================================
// Storage Helper (للصور والملفات)
// ====================================
export const storageApi = {
  async uploadFile(
    bucket: string,
    path: string,
    file: File
  ): Promise<string> {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });
    
    if (error) handleDatabaseError(error);
    
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);
    
    return publicUrl;
  },

  async deleteFile(bucket: string, path: string) {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);
    
    if (error) handleDatabaseError(error);
  },

  getPublicUrl(bucket: string, path: string): string {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);
    
    return data.publicUrl;
  }
};
