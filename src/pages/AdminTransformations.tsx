import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { AdminLayout } from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Eye, Edit, Trash2, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { TransformationFormDialog } from "@/components/TransformationFormDialog";

interface Transformation {
  id: string;
  title: string;
  description: string | null;
  before_image: string;
  after_image: string;
  location: string | null;
  project_date: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export default function AdminTransformations() {
  const [transformations, setTransformations] = useState<Transformation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTransformation, setSelectedTransformation] = useState<Transformation | undefined>();
  const { toast } = useToast();

  const fetchTransformations = async () => {
    try {
      const { data, error } = await supabase
        .from('transformations')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        throw error;
      }

      setTransformations(data || []);
    } catch (error: any) {
      toast({
        title: "خطأ في تحميل البيانات",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransformations();
  }, []);

  const handleDeleteTransformation = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المشروع؟")) return;

    try {
      const { error } = await supabase
        .from('transformations')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      setTransformations(prev => prev.filter(t => t.id !== id));
      toast({
        title: "تم الحذف بنجاح",
        description: "تم حذف المشروع بنجاح"
      });
    } catch (error: any) {
      toast({
        title: "خطأ في الحذف",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const toggleTransformationStatus = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('transformations')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) {
        throw error;
      }

      setTransformations(prev => 
        prev.map(t => 
          t.id === id ? { ...t, is_active: !currentStatus } : t
        )
      );

      toast({
        title: "تم التحديث بنجاح",
        description: `تم ${!currentStatus ? 'تفعيل' : 'إلغاء'} المشروع`
      });
    } catch (error: any) {
      toast({
        title: "خطأ في التحديث",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const filteredTransformations = transformations.filter(t =>
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.location && t.location.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <AdminLayout>
      <Helmet>
        <title>إدارة المشاريع المميزة - Gluwabiy Admin</title>
        <meta name="description" content="إدارة وتحرير المشاريع المميزة والتحولات" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">إدارة المشاريع المميزة</h1>
            <p className="text-muted-foreground mt-2">
              إدارة وتحرير مشاريع التحول والنتائج المميزة
            </p>
          </div>
          <Button 
            className="gap-2 hover:scale-105 active:scale-95 transition-all duration-300"
            onClick={() => {
              setSelectedTransformation(undefined);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة مشروع جديد
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>البحث والفلترة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="البحث في المشاريع..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>المشاريع المميزة ({filteredTransformations.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground mt-2">جاري التحميل...</p>
              </div>
            ) : filteredTransformations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">لا توجد مشاريع مميزة</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-right p-4 font-semibold">العنوان</th>
                      <th className="text-right p-4 font-semibold">الموقع</th>
                      <th className="text-right p-4 font-semibold">تاريخ المشروع</th>
                      <th className="text-right p-4 font-semibold">الحالة</th>
                      <th className="text-center p-4 font-semibold">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransformations.map((transformation) => (
                      <tr key={transformation.id} className="border-b hover:bg-muted/50">
                        <td className="p-4">
                          <div>
                            <p className="font-medium">{transformation.title}</p>
                            {transformation.description && (
                              <p className="text-sm text-muted-foreground truncate max-w-xs">
                                {transformation.description}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          {transformation.location || 'غير محدد'}
                        </td>
                        <td className="p-4">
                          {transformation.project_date ? (
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              {new Date(transformation.project_date).toLocaleDateString('ar-SA')}
                            </div>
                          ) : (
                            'غير محدد'
                          )}
                        </td>
                        <td className="p-4">
                          <Badge variant={transformation.is_active ? "default" : "secondary"}>
                            {transformation.is_active ? 'نشط' : 'غير نشط'}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 w-8 p-0 hover:scale-110 active:scale-95 transition-all duration-200"
                              onClick={() => {
                                toast({
                                  title: "قريباً",
                                  description: "وظيفة المعاينة ستكون متاحة قريباً"
                                });
                              }}
                              title="معاينة المشروع"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 w-8 p-0 hover:scale-110 active:scale-95 transition-all duration-200"
                              onClick={() => {
                                setSelectedTransformation(transformation);
                                setDialogOpen(true);
                              }}
                              title="تعديل المشروع"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => toggleTransformationStatus(transformation.id, transformation.is_active)}
                              className="h-8 w-8 p-0 hover:scale-110 active:scale-95 transition-all duration-200"
                              title={transformation.is_active ? 'إلغاء تفعيل المشروع' : 'تفعيل المشروع'}
                            >
                              <Badge variant={transformation.is_active ? "destructive" : "default"} className="text-xs">
                                {transformation.is_active ? 'إلغاء' : 'تفعيل'}
                              </Badge>
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteTransformation(transformation.id)}
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:scale-110 active:scale-95 transition-all duration-200"
                              title="حذف المشروع"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <TransformationFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        transformation={selectedTransformation}
        onSuccess={fetchTransformations}
      />
    </AdminLayout>
  );
}