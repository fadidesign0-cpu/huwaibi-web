import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Eye, 
  Download, 
  CheckCircle, 
  XCircle,
  Clock,
  Filter,
  User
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface JobApplication {
  id: string;
  job_id: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  experience_years: number;
  education: string;
  cv_url: string | null;
  cover_letter: string | null;
  status: 'new' | 'reviewing' | 'accepted' | 'rejected' | 'interviewed';
  admin_notes: string | null;
  created_at: string;
  job_openings?: {
    title: string;
    department: string;
  };
}

export default function AdminJobs() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null);
  const [notes, setNotes] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const statusOptions = [
    { value: "all", label: "جميع الحالات", color: "" },
    { value: "new", label: "جديد", color: "bg-blue-500" },
    { value: "reviewing", label: "قيد المراجعة", color: "bg-yellow-500" },
    { value: "interviewed", label: "تمت المقابلة", color: "bg-purple-500" },
    { value: "accepted", label: "مقبول", color: "bg-green-500" },
    { value: "rejected", label: "مرفوض", color: "bg-red-500" }
  ];

  const educationLabels: { [key: string]: string } = {
    "high-school": "الثانوية العامة",
    "diploma": "دبلوم",
    "bachelor": "بكالوريوس",
    "master": "ماجستير",
    "phd": "دكتوراه",
    "other": "أخرى"
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('job_applications')
        .select(`
          *,
          job_openings (
            title,
            department
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications((data || []) as JobApplication[]);
    } catch (error: any) {
      toast({
        title: "خطأ في تحميل الطلبات",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateApplicationStatus = async (id: string, newStatus: string, adminNotes?: string) => {
    try {
      const updateData: any = { status: newStatus };
      if (adminNotes !== undefined) {
        updateData.admin_notes = adminNotes;
      }

      const { error } = await supabase
        .from('job_applications')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      setApplications(applications.map(app => 
        app.id === id 
          ? { ...app, status: newStatus as any, admin_notes: adminNotes || app.admin_notes }
          : app
      ));

      toast({
        title: "تم تحديث حالة الطلب",
        description: `تم تغيير الحالة إلى: ${statusOptions.find(s => s.value === newStatus)?.label}`
      });

      setDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "خطأ في تحديث الحالة",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const openApplicationDialog = (application: JobApplication) => {
    setSelectedApplication(application);
    setNotes(application.admin_notes || "");
    setDialogOpen(true);
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.job_openings?.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const option = statusOptions.find(s => s.value === status);
    return (
      <Badge className={`${option?.color} text-white`}>
        {option?.label || status}
      </Badge>
    );
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>إدارة طلبات التوظيف - لوحة التحكم</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">إدارة طلبات التوظيف</h1>
          <p className="text-muted-foreground">مراجعة والرد على طلبات التوظيف</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {statusOptions.slice(1).map((status) => {
            const count = applications.filter(app => app.status === status.value).length;
            return (
              <Card key={status.value}>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">{count}</div>
                  <p className="text-xs text-muted-foreground">{status.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="البحث في الطلبات..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pr-10"
                  />
                </div>
              </div>
              <div className="w-full sm:w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <Filter className="me-2 h-4 w-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Applications Table */}
        <Card>
          <CardHeader>
            <CardTitle>طلبات التوظيف ({filteredApplications.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-muted-foreground">جاري تحميل الطلبات...</p>
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="text-center py-8">
                <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">لا توجد طلبات توظيف</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">المتقدم</TableHead>
                      <TableHead className="text-right">الوظيفة</TableHead>
                      <TableHead className="text-right">الخبرة</TableHead>
                      <TableHead className="text-right">المؤهل</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">تاريخ التقديم</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredApplications.map((application) => (
                      <TableRow key={application.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{application.full_name}</div>
                            <div className="text-sm text-muted-foreground">
                              {application.email}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {application.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {application.job_openings?.title || 'غير محدد'}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {application.job_openings?.department}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{application.experience_years} سنة</TableCell>
                        <TableCell>
                          {educationLabels[application.education] || application.education}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(application.status)}
                        </TableCell>
                        <TableCell>
                          {new Date(application.created_at).toLocaleDateString('ar-SA')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 justify-end">
                            <Button
                              variant="ghost" 
                              size="sm"
                              onClick={() => openApplicationDialog(application)}
                              className="hover:bg-accent/10 hover:scale-110 active:scale-95 transition-all"
                              title="عرض التفاصيل"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {application.cv_url && (
                              <Button 
                                variant="ghost" 
                                size="sm"
                                asChild
                                className="hover:bg-accent/10 hover:scale-110 active:scale-95 transition-all"
                                title="تحميل السيرة الذاتية"
                              >
                                <a href={application.cv_url} target="_blank" rel="noopener noreferrer">
                                  <Download className="h-4 w-4" />
                                </a>
                              </Button>
                            )}
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => updateApplicationStatus(application.id, 'accepted')}
                              className="text-green-600 hover:bg-green-50 hover:scale-110 active:scale-95 transition-all"
                              title="قبول الطلب"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => updateApplicationStatus(application.id, 'rejected')}
                              className="text-red-600 hover:bg-red-50 hover:scale-110 active:scale-95 transition-all"
                              title="رفض الطلب"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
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

        {/* Application Details Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            {selectedApplication && (
              <>
                <DialogHeader>
                  <DialogTitle>تفاصيل طلب التوظيف</DialogTitle>
                  <DialogDescription>
                    طلب مقدم من {selectedApplication.full_name}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                  {/* Personal Info */}
                  <div>
                    <h4 className="font-semibold mb-3">المعلومات الشخصية</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><strong>الاسم:</strong> {selectedApplication.full_name}</div>
                      <div><strong>البريد:</strong> {selectedApplication.email}</div>
                      <div><strong>الهاتف:</strong> {selectedApplication.phone}</div>
                      <div><strong>العنوان:</strong> {selectedApplication.address}</div>
                    </div>
                  </div>

                  {/* Professional Info */}
                  <div>
                    <h4 className="font-semibold mb-3">المعلومات المهنية</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><strong>سنوات الخبرة:</strong> {selectedApplication.experience_years}</div>
                      <div><strong>المؤهل الدراسي:</strong> {educationLabels[selectedApplication.education]}</div>
                    </div>
                  </div>

                  {/* Job Info */}
                  {selectedApplication.job_openings && (
                    <div>
                      <h4 className="font-semibold mb-3">تفاصيل الوظيفة</h4>
                      <div className="text-sm">
                        <div><strong>المنصب:</strong> {selectedApplication.job_openings.title}</div>
                        <div><strong>القسم:</strong> {selectedApplication.job_openings.department}</div>
                      </div>
                    </div>
                  )}

                  {/* Cover Letter */}
                  {selectedApplication.cover_letter && (
                    <div>
                      <h4 className="font-semibold mb-3">الرسالة التعريفية</h4>
                      <div className="bg-muted p-3 rounded text-sm">
                        {selectedApplication.cover_letter}
                      </div>
                    </div>
                  )}

                  {/* Status & Actions */}
                  <div>
                    <h4 className="font-semibold mb-3">حالة الطلب</h4>
                    <div className="space-y-4">
                      <Select
                        value={selectedApplication.status}
                        onValueChange={(value) => setSelectedApplication({
                          ...selectedApplication,
                          status: value as any
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.slice(1).map((status) => (
                            <SelectItem key={status.value} value={status.value}>
                              {status.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <div>
                        <label className="block text-sm font-medium mb-2">ملاحظات إدارية</label>
                        <Textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="أضف ملاحظاتك هنا..."
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button
                          onClick={() => updateApplicationStatus(
                            selectedApplication.id,
                            selectedApplication.status,
                            notes
                          )}
                          className="bg-primary hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all"
                        >
                          حفظ التغييرات
                        </Button>
                        {selectedApplication.cv_url && (
                          <Button 
                            variant="outline" 
                            asChild
                            className="hover:scale-105 active:scale-95 transition-all"
                          >
                            <a href={selectedApplication.cv_url} target="_blank" rel="noopener noreferrer">
                              <Download className="ml-2 h-4 w-4" />
                              تحميل السيرة الذاتية
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}