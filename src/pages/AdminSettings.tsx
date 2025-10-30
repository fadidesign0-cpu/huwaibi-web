import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { AdminLayout } from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Save, Settings as SettingsIcon, Globe, Shield, Bell, Power } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CompanySetting {
  id: string;
  key: string;
  value: string;
}

export default function AdminSettings() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('company_settings')
        .select('*');

      if (error) {
        throw error;
      }

      const settingsMap: Record<string, string> = {};
      data?.forEach((setting: CompanySetting) => {
        settingsMap[setting.key] = setting.value;
      });

      setSettings(settingsMap);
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

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSettingChange = (key: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const settingsArray = Object.entries(settings).map(([key, value]) => ({
        key,
        value
      }));

      for (const setting of settingsArray) {
        const { error } = await supabase
          .from('company_settings')
          .upsert({ 
            key: setting.key, 
            value: setting.value 
          }, { 
            onConflict: 'key' 
          });

        if (error) {
          throw error;
        }
      }

      toast({
        title: "تم الحفظ بنجاح",
        description: "تم حفظ الإعدادات بنجاح"
      });
    } catch (error: any) {
      toast({
        title: "خطأ في الحفظ",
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
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Helmet>
        <title>إعدادات النظام - Gluwabiy Admin</title>
        <meta name="description" content="إعدادات وتكوين النظام العام" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">إعدادات النظام</h1>
            <p className="text-muted-foreground mt-2">
              تكوين الإعدادات العامة للنظام والموقع
            </p>
          </div>
          <Button 
            onClick={saveSettings} 
            disabled={saving} 
            className="gap-2 hover:scale-105 active:scale-95 transition-all"
          >
            <Save className="h-4 w-4" />
            {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* إعدادات عامة */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="h-5 w-5" />
                الإعدادات العامة
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="site_name">اسم الموقع</Label>
                <Input
                  id="site_name"
                  value={settings.site_name || ''}
                  onChange={(e) => handleSettingChange('site_name', e.target.value)}
                  placeholder="HUWAIBI Reinigung"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="founded_year">سنة التأسيس</Label>
                <Input
                  id="founded_year"
                  type="number"
                  value={settings.founded_year || '2025'}
                  onChange={(e) => handleSettingChange('founded_year', e.target.value)}
                  placeholder="2025"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="site_description">وصف الموقع</Label>
                <Textarea
                  id="site_description"
                  value={settings.site_description || ''}
                  onChange={(e) => handleSettingChange('site_description', e.target.value)}
                  placeholder="شركة تنظيف احترافية في ألمانيا"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="site_keywords">الكلمات المفتاحية</Label>
                <Input
                  id="site_keywords"
                  value={settings.site_keywords || ''}
                  onChange={(e) => handleSettingChange('site_keywords', e.target.value)}
                  placeholder="تنظيف, خدمات تنظيف, ألمانيا"
                />
              </div>
            </CardContent>
          </Card>

          {/* معلومات الاتصال */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                معلومات الاتصال
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="company_phone">رقم الهاتف</Label>
                <Input
                  id="company_phone"
                  value={settings.company_phone || ''}
                  onChange={(e) => handleSettingChange('company_phone', e.target.value)}
                  placeholder="+49 123 456 7890"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company_email">البريد الإلكتروني</Label>
                <Input
                  id="company_email"
                  type="email"
                  value={settings.company_email || ''}
                  onChange={(e) => handleSettingChange('company_email', e.target.value)}
                  placeholder="info@gluwabiy.de"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company_address">العنوان</Label>
                <Textarea
                  id="company_address"
                  value={settings.company_address || ''}
                  onChange={(e) => handleSettingChange('company_address', e.target.value)}
                  placeholder="العنوان الكامل للشركة"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* إعدادات SEO */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                إعدادات SEO
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="meta_title">عنوان الصفحة الافتراضي</Label>
                <Input
                  id="meta_title"
                  value={settings.meta_title || ''}
                  onChange={(e) => handleSettingChange('meta_title', e.target.value)}
                  placeholder="Gluwabiy - شركة التنظيف الاحترافية في ألمانيا"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meta_description">وصف الصفحة الافتراضي</Label>
                <Textarea
                  id="meta_description"
                  value={settings.meta_description || ''}
                  onChange={(e) => handleSettingChange('meta_description', e.target.value)}
                  placeholder="نقدم خدمات التنظيف الاحترافية للمنازل والمكاتب في ألمانيا"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="google_analytics_id">معرف Google Analytics</Label>
                <Input
                  id="google_analytics_id"
                  value={settings.google_analytics_id || ''}
                  onChange={(e) => handleSettingChange('google_analytics_id', e.target.value)}
                  placeholder="GA-XXXXXXXXX-X"
                />
              </div>
            </CardContent>
          </Card>

          {/* إعدادات الأمان */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                إعدادات الأمان
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Kill Switch - تعطيل/تفعيل الموقع */}
              <div className="p-4 border border-destructive/30 rounded-lg bg-destructive/5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Power className="h-5 w-5 text-destructive" />
                    <Label htmlFor="site_active" className="font-semibold">
                      حالة الموقع (Kill Switch)
                    </Label>
                  </div>
                  <Switch
                    id="site_active"
                    checked={settings.site_active === 'true'}
                    onCheckedChange={(checked) => {
                      if (!checked && !confirm('⚠️ تحذير: هل أنت متأكد من تعطيل الموقع؟ سيتم عرض صفحة الصيانة لجميع الزوار (ما عدا لوحة التحكم)')) {
                        return;
                      }
                      handleSettingChange('site_active', checked.toString());
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {settings.site_active === 'true' ? (
                    <span className="text-green-600 font-medium">✓ الموقع نشط ويعمل بشكل طبيعي</span>
                  ) : (
                    <span className="text-destructive font-medium">✗ الموقع معطل - يتم عرض صفحة الصيانة للزوار</span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  <strong>ملاحظة:</strong> عند تعطيل الموقع، سيتم عرض صفحة صيانة احترافية لجميع الزوار. لوحة التحكم ستبقى متاحة للأدمن في جميع الأحوال.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="maintenance_mode">وضع الصيانة</Label>
                <Switch
                  id="maintenance_mode"
                  checked={settings.maintenance_mode === 'true'}
                  onCheckedChange={(checked) => 
                    handleSettingChange('maintenance_mode', checked.toString())
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="registration_enabled">السماح بالتسجيل</Label>
                <Switch
                  id="registration_enabled"
                  checked={settings.registration_enabled === 'true'}
                  onCheckedChange={(checked) => 
                    handleSettingChange('registration_enabled', checked.toString())
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="max_file_size">الحد الأقصى لحجم الملف (MB)</Label>
                <Input
                  id="max_file_size"
                  type="number"
                  value={settings.max_file_size || '5'}
                  onChange={(e) => handleSettingChange('max_file_size', e.target.value)}
                  placeholder="5"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* معلومات المطور */}
        <Card className="border-accent/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              معلومات المطور
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="developer_name">اسم المطور</Label>
                <Input
                  id="developer_name"
                  value={settings.developer_name || 'Fadi Alyosofy'}
                  onChange={(e) => handleSettingChange('developer_name', e.target.value)}
                  placeholder="Fadi Alyosofy"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="developer_email">البريد الإلكتروني للمطور</Label>
                <Input
                  id="developer_email"
                  type="email"
                  value={settings.developer_email || '7fayo7@gmail.com'}
                  onChange={(e) => handleSettingChange('developer_email', e.target.value)}
                  placeholder="7fayo7@gmail.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="developer_phone">رقم هاتف المطور</Label>
                <Input
                  id="developer_phone"
                  value={settings.developer_phone || '+967779921454'}
                  onChange={(e) => handleSettingChange('developer_phone', e.target.value)}
                  placeholder="+967779921454"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              سيتم عرض هذه المعلومات في Footer الموقع
            </p>
          </CardContent>
        </Card>

        {/* إعدادات الإشعارات */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              إعدادات الإشعارات
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="email_notifications">إشعارات البريد الإلكتروني</Label>
                <Switch
                  id="email_notifications"
                  checked={settings.email_notifications === 'true'}
                  onCheckedChange={(checked) => 
                    handleSettingChange('email_notifications', checked.toString())
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="sms_notifications">إشعارات الرسائل النصية</Label>
                <Switch
                  id="sms_notifications"
                  checked={settings.sms_notifications === 'true'}
                  onCheckedChange={(checked) => 
                    handleSettingChange('sms_notifications', checked.toString())
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="new_job_notifications">إشعار طلبات التوظيف الجديدة</Label>
                <Switch
                  id="new_job_notifications"
                  checked={settings.new_job_notifications === 'true'}
                  onCheckedChange={(checked) => 
                    handleSettingChange('new_job_notifications', checked.toString())
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="new_contact_notifications">إشعار رسائل الاتصال الجديدة</Label>
                <Switch
                  id="new_contact_notifications"
                  checked={settings.new_contact_notifications === 'true'}
                  onCheckedChange={(checked) => 
                    handleSettingChange('new_contact_notifications', checked.toString())
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button 
            onClick={saveSettings} 
            disabled={saving} 
            size="lg" 
            className="gap-2 hover:scale-105 active:scale-95 transition-all"
          >
            <Save className="h-5 w-5" />
            {saving ? 'جاري الحفظ...' : 'حفظ جميع الإعدادات'}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}