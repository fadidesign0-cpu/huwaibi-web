import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Briefcase, 
  MessageSquare, 
  Settings, 
  FileText, 
  Image,
  TrendingUp,
  Calendar,
  Eye,
  Building
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { AdminLayout } from "@/components/AdminLayout";

interface Stats {
  totalApplications: number;
  newApplications: number;
  totalMessages: number;
  newMessages: number;
  totalServices: number;
  totalTransformations: number;
  totalMediaFiles: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalApplications: 0,
    newApplications: 0,
    totalMessages: 0,
    newMessages: 0,
    totalServices: 0,
    totalTransformations: 0,
    totalMediaFiles: 0
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch job applications stats
      const { data: applications, error: appsError } = await supabase
        .from('job_applications')
        .select('id, status, created_at');

      // Fetch contact messages stats
      const { data: messages, error: messagesError } = await supabase
        .from('contact_messages')
        .select('id, status, created_at');

      // Fetch services count
      const { data: services, error: servicesError } = await supabase
        .from('services')
        .select('id');

      // Fetch transformations count
      const { data: transformations, error: transformationsError } = await supabase
        .from('transformations')
        .select('id');

      // Fetch media files count
      const { data: mediaFiles, error: mediaError } = await supabase
        .from('media_files')
        .select('id');

      if (appsError || messagesError || servicesError || transformationsError || mediaError) {
        throw new Error('خطأ في تحميل الإحصائيات');
      }

      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      setStats({
        totalApplications: applications?.length || 0,
        newApplications: applications?.filter(app => 
          app.status === 'new' && new Date(app.created_at) > weekAgo
        ).length || 0,
        totalMessages: messages?.length || 0,
        newMessages: messages?.filter(msg => 
          msg.status === 'new' && new Date(msg.created_at) > weekAgo
        ).length || 0,
        totalServices: services?.length || 0,
        totalTransformations: transformations?.length || 0,
        totalMediaFiles: mediaFiles?.length || 0
      });
    } catch (error: any) {
      toast({
        title: "خطأ في تحميل الإحصائيات",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: "معلومات الشركة",
      description: "تحديث معلومات الشركة",
      icon: Building,
      href: "/admin/company",
      color: "bg-slate-600"
    },
    {
      title: "إدارة الخدمات",
      description: "إضافة وتعديل خدمات الشركة",
      icon: Briefcase,
      href: "/admin/services",
      color: "bg-blue-600"
    },
    {
      title: "المشاريع المميزة",
      description: "إدارة صور قبل وبعد التنظيف",
      icon: TrendingUp,
      href: "/admin/transformations",
      color: "bg-pink-600"
    },
    {
      title: "إدارة الملفات",
      description: "رفع وتنظيم الصور والملفات",
      icon: Image,
      href: "/admin/media",
      color: "bg-orange-600"
    },
    {
      title: "طلبات التوظيف",
      description: "مراجعة طلبات التوظيف الجديدة",
      icon: Users,
      href: "/admin/jobs",
      color: "bg-green-600",
      badge: stats.newApplications > 0 ? stats.newApplications : undefined
    },
    {
      title: "رسائل الاتصال",
      description: "الرد على رسائل العملاء",
      icon: MessageSquare,
      href: "/admin/contacts",
      color: "bg-purple-600",
      badge: stats.newMessages > 0 ? stats.newMessages : undefined
    },
    {
      title: "الإعدادات",
      description: "تكوين إعدادات النظام",
      icon: Settings,
      href: "/admin/settings",
      color: "bg-gray-600"
    }
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">جاري تحميل الإحصائيات...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Helmet>
        <title>لوحة التحكم - Gluwabiy Reinigung</title>
        <meta name="description" content="لوحة التحكم الإدارية لإدارة الموقع والخدمات" />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary to-primary-foreground text-white p-6 rounded-lg">
          <h1 className="text-3xl font-bold mb-2">مرحباً بك في لوحة التحكم</h1>
          <p className="text-primary-foreground/80">
            مرحباً {user?.email}، يمكنك من هنا إدارة جميع جوانب الموقع
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي طلبات التوظيف</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalApplications}</div>
              {stats.newApplications > 0 && (
                <p className="text-xs text-green-600">
                  +{stats.newApplications} جديد هذا الأسبوع
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">رسائل الاتصال</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMessages}</div>
              {stats.newMessages > 0 && (
                <p className="text-xs text-green-600">
                  +{stats.newMessages} جديد هذا الأسبوع
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الخدمات المتاحة</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalServices}</div>
              <p className="text-xs text-muted-foreground">خدمة نشطة</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">المشاريع المميزة</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTransformations}</div>
              <p className="text-xs text-muted-foreground">مشروع نشط</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الملفات المرفوعة</CardTitle>
              <Image className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMediaFiles}</div>
              <p className="text-xs text-muted-foreground">ملف محفوظ</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">نشاط هذا الأسبوع</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.newApplications + stats.newMessages}
              </div>
              <p className="text-xs text-muted-foreground">طلب ورسالة جديدة</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-2xl font-bold mb-6">الإجراءات السريعة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quickActions.map((action) => {
              const IconComponent = action.icon;
              return (
                <Card key={action.href} className="hover:shadow-lg transition-shadow cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`p-2 rounded-lg ${action.color} text-white`}>
                            <IconComponent className="h-5 w-5" />
                          </div>
                          <h3 className="font-semibold">{action.title}</h3>
                          {action.badge && (
                            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                              {action.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-muted-foreground text-sm mb-4">
                          {action.description}
                        </p>
                        <Button 
                          onClick={() => navigate(action.href)}
                          variant="outline" 
                          size="sm"
                          className="group-hover:bg-primary group-hover:text-primary-foreground hover:scale-105 active:scale-95 transition-all duration-300"
                        >
                          <Eye className="me-2 h-4 w-4" />
                          عرض
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Recent Activity - Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle>الأنشطة الحديثة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center text-muted-foreground py-8">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>سيتم عرض الأنشطة الحديثة هنا قريباً</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}