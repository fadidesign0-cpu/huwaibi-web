import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Filter
} from "lucide-react";
import { AdminLayout } from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ServiceFormDialog } from "@/components/ServiceFormDialog";

interface Service {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  category: string;
  price: string;
  duration: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | undefined>();
  const { toast } = useToast();

  const categories = [
    { value: "all", label: "جميع الفئات" },
    { value: "office", label: "تنظيف المكاتب" },
    { value: "home", label: "تنظيف المنازل" },
    { value: "windows", label: "تنظيف النوافذ" },
    { value: "eco", label: "التنظيف البيئي" }
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setServices(data || []);
    } catch (error: any) {
      toast({
        title: "خطأ في تحميل الخدمات",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setServices(services.filter(service => service.id !== id));
      toast({
        title: "تم حذف الخدمة",
        description: "تم حذف الخدمة بنجاح"
      });
    } catch (error: any) {
      toast({
        title: "خطأ في حذف الخدمة",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const toggleServiceStatus = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('services')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;

      setServices(services.map(service => 
        service.id === id 
          ? { ...service, is_active: !currentStatus }
          : service
      ));

      toast({
        title: "تم تحديث حالة الخدمة",
        description: `الخدمة ${!currentStatus ? 'مفعلة' : 'معطلة'} الآن`
      });
    } catch (error: any) {
      toast({
        title: "خطأ في تحديث الخدمة",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.short_description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || service.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <AdminLayout>
      <Helmet>
        <title>إدارة الخدمات - لوحة التحكم</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">إدارة الخدمات</h1>
            <p className="text-muted-foreground">إضافة وتعديل وإدارة خدمات الشركة</p>
          </div>
          <Button 
            className="bg-primary hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all duration-300"
            onClick={() => {
              setSelectedService(undefined);
            setDialogOpen(true);
            }}
          >
            <Plus className="me-2 h-4 w-4" />
            إضافة خدمة جديدة
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="البحث في الخدمات..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pr-10"
                  />
                </div>
              </div>
              <div className="w-full sm:w-48">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <Filter className="me-2 h-4 w-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services Table */}
        <Card>
          <CardHeader>
            <CardTitle>الخدمات المتاحة ({filteredServices.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-muted-foreground">جاري تحميل الخدمات...</p>
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">لا توجد خدمات متاحة</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">العنوان</TableHead>
                      <TableHead className="text-right">الفئة</TableHead>
                      <TableHead className="text-right">السعر</TableHead>
                      <TableHead className="text-right">المدة</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredServices.map((service) => (
                      <TableRow key={service.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{service.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {service.short_description}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {categories.find(cat => cat.value === service.category)?.label || service.category}
                          </Badge>
                        </TableCell>
                        <TableCell>{service.price}</TableCell>
                        <TableCell>{service.duration}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={service.is_active ? "default" : "secondary"}
                            className={service.is_active ? "bg-green-500" : ""}
                          >
                            {service.is_active ? "نشط" : "معطل"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 justify-end">
                            <Button
                              variant="ghost" 
                              size="sm"
                              className="hover:bg-accent/10 hover:scale-110 active:scale-95 transition-all"
                              onClick={() => {
                                toast({
                                  title: "قريباً",
                                  description: "صفحة عرض تفاصيل الخدمة قيد التطوير"
                                });
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="hover:bg-accent/10 hover:scale-110 active:scale-95 transition-all"
                              onClick={() => {
                                setSelectedService(service);
                                setDialogOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleServiceStatus(service.id, service.is_active)}
                              className="hover:bg-accent/10 hover:scale-110 active:scale-95 transition-all"
                            >
                              {service.is_active ? "تعطيل" : "تفعيل"}
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-red-600 hover:bg-red-50 hover:scale-110 active:scale-95 transition-all"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    هل أنت متأكد من حذف الخدمة "{service.title}"؟ 
                                    لا يمكن التراجع عن هذا الإجراء.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="hover:scale-105 active:scale-95 transition-all">
                                    إلغاء
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteService(service.id)}
                                    className="bg-red-600 hover:bg-red-700 hover:scale-105 active:scale-95 transition-all"
                                  >
                                    حذف
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ServiceFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        service={selectedService}
        onSuccess={fetchServices}
      />
    </AdminLayout>
  );
}