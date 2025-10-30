import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import MaintenanceMode from "./MaintenanceMode";

interface KillSwitchGuardProps {
  children: React.ReactNode;
}

export const KillSwitchGuard = ({ children }: KillSwitchGuardProps) => {
  const [isActive, setIsActive] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  // استثناء صفحات الأدمن وصفحة تسجيل الدخول من Kill Switch
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    checkSiteStatus();

    // الاستماع للتغييرات في الوقت الفعلي
    const channel = supabase
      .channel('site-status-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'company_settings',
          filter: 'key=eq.site_active'
        },
        (payload) => {
          if (payload.new && 'value' in payload.new) {
            const newValue = (payload.new as { value: string }).value;
            setIsActive(newValue === 'true');
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const checkSiteStatus = async () => {
    try {
      const { data, error } = await supabase
        .from('company_settings')
        .select('value')
        .eq('key', 'site_active')
        .single();

      if (error) {
        console.error('Error fetching site status:', error);
        // في حالة الخطأ، نفترض أن الموقع نشط لتجنب تعطيل الموقع بالخطأ
        setIsActive(true);
      } else {
        setIsActive(data?.value === 'true');
      }
    } catch (error) {
      console.error('Error checking site status:', error);
      setIsActive(true);
    } finally {
      setLoading(false);
    }
  };

  // أثناء التحميل، نعرض شاشة فارغة أو loader
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // إذا كان الموقع معطل والمستخدم ليس في صفحات الأدمن
  if (isActive === false && !isAdminRoute) {
    return <MaintenanceMode />;
  }

  // الموقع نشط أو المستخدم في صفحات الأدمن
  return <>{children}</>;
};
