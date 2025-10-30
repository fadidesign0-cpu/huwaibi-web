import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Building, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Globe,
  Save
} from "lucide-react";
import { AdminLayout } from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CompanySettings {
  [key: string]: string;
}

export default function AdminCompany() {
  const [settings, setSettings] = useState<CompanySettings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const settingsConfig = [
    {
      category: "معلومات الشركة الأساسية",
      icon: Building,
      fields: [
        { key: "company_name", label: "اسم الشركة", type: "text", icon: Building },
        { key: "company_email", label: "البريد الإلكتروني", type: "email", icon: Mail },
        { key: "company_phone", label: "رقم الهاتف", type: "tel", icon: Phone },
        { key: "company_address", label: "العنوان", type: "text", icon: MapPin },
        { key: "working_hours", label: "أوقات العمل", type: "text", icon: Clock }
      ]
    },
    {
      category: "محتوى الصفحة الرئيسية",
      icon: Globe,
      fields: [
        { key: "hero_title", label: "العنوان الرئيسي", type: "text", icon: Globe },
        { key: "hero_subtitle", label: "النص الفرعي", type: "textarea", icon: Globe }
      ]
    },
    {
      category: "وسائل التواصل الاجتماعي",
      icon: Globe,
      fields: [
        { key: "facebook_url", label: "رابط فيسبوك", type: "url", icon: Globe },
        { key: "instagram_url", label: "رابط إنستجرام", type: "url", icon: Globe },
        { key: "linkedin_url", label: "رابط لينكد إن", type: "url", icon: Globe }
      ]
    }
  ];

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('company_settings')
        .select('key, value');

      if (error) throw error;

      const settingsObj: CompanySettings = {};
      data?.forEach(item => {
        settingsObj[item.key] = item.value;
      });

      setSettings(settingsObj);
    } catch (error: any) {
      toast({
        title: "خطأ في تحميل الإعدادات",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      // Convert settings object to array of upsert operations
      const upsertData = Object.entries(settings).map(([key, value]) => ({
        key,
        value
      }));

      const { error } = await supabase
        .from('company_settings')
        .upsert(upsertData, { onConflict: 'key' });

      if (error) throw error;

      toast({
        title: "تم حفظ الإعدادات",
        description: "تم تحديث إعدادات الشركة بنجاح"
      });
    } catch (error: any) {
      toast({
        title: "خطأ في حفظ الإعدادات",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">جاري تحميل الإعدادات...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Helmet>
        <title>إدارة معلومات الشركة - لوحة التحكم</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">إدارة معلومات الشركة</h1>
            <p className="text-muted-foreground">تحديث المعلومات والإعدادات العامة للشركة</p>
          </div>
          <Button 
            onClick={saveSettings}
            disabled={saving}
            className="bg-primary hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all duration-300"
          >
            {saving ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                جاري الحفظ...
              </div>
            ) : (
              <>
                <Save className="me-2 h-4 w-4" />
                حفظ التغييرات
              </>
            )}
          </Button>
        </div>

        {/* Settings Categories */}
        {settingsConfig.map((category) => {
          const CategoryIcon = category.icon;
          
          return (
            <Card key={category.category}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <CategoryIcon className="h-5 w-5 text-primary" />
                  {category.category}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {category.fields.map((field) => {
                  const FieldIcon = field.icon;
                  
                  return (
                    <div key={field.key} className="space-y-2">
                      <Label htmlFor={field.key} className="flex items-center gap-2">
                        <FieldIcon className="h-4 w-4 text-muted-foreground" />
                        {field.label}
                      </Label>
                      
                      {field.type === "textarea" ? (
                        <Textarea
                          id={field.key}
                          value={settings[field.key] || ""}
                          onChange={(e) => handleSettingChange(field.key, e.target.value)}
                          placeholder={`أدخل ${field.label}`}
                          rows={3}
                        />
                      ) : (
                        <Input
                          id={field.key}
                          type={field.type}
                          value={settings[field.key] || ""}
                          onChange={(e) => handleSettingChange(field.key, e.target.value)}
                          placeholder={`أدخل ${field.label}`}
                        />
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          );
        })}

        {/* Preview Section */}
        <Card>
          <CardHeader>
            <CardTitle>معاينة المعلومات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gradient-to-r from-primary to-primary-foreground text-white p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-2">
                {settings.hero_title || "عنوان الشركة"}
              </h2>
              <p className="text-primary-foreground/80 mb-4">
                {settings.hero_subtitle || "وصف الشركة"}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  {settings.company_name || "اسم الشركة"}
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {settings.company_email || "البريد الإلكتروني"}
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  {settings.company_phone || "رقم الهاتف"}
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {settings.company_address || "العنوان"}
                </div>
                <div className="flex items-center gap-2 col-span-full">
                  <Clock className="h-4 w-4" />
                  {settings.working_hours || "أوقات العمل"}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-primary-foreground/20">
                <p className="text-sm text-primary-foreground/80">وسائل التواصل الاجتماعي:</p>
                <div className="flex gap-4 mt-2">
                  {settings.facebook_url && (
                    <a href={settings.facebook_url} className="text-sm hover:underline">
                      فيسبوك
                    </a>
                  )}
                  {settings.instagram_url && (
                    <a href={settings.instagram_url} className="text-sm hover:underline">
                      إنستجرام
                    </a>
                  )}
                  {settings.linkedin_url && (
                    <a href={settings.linkedin_url} className="text-sm hover:underline">
                      لينكد إن
                    </a>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Button - Bottom */}
        <div className="flex justify-center">
          <Button 
            onClick={saveSettings}
            disabled={saving}
            size="lg"
            className="bg-primary hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all duration-300"
          >
            {saving ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                جاري الحفظ...
              </div>
            ) : (
              <>
                <Save className="me-2 h-4 w-4" />
                حفظ جميع التغييرات
              </>
            )}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}