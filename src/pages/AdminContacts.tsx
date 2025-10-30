import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Search, 
  Eye, 
  Reply, 
  CheckCircle,
  MessageSquare,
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  message: string;
  status: 'new' | 'responded' | 'closed';
  admin_response: string | null;
  created_at: string;
  updated_at: string;
}

export default function AdminContacts() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [response, setResponse] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const statusOptions = [
    { value: "all", label: "جميع الحالات", color: "" },
    { value: "new", label: "جديد", color: "bg-blue-500" },
    { value: "responded", label: "تم الرد", color: "bg-green-500" },
    { value: "closed", label: "مغلق", color: "bg-gray-500" }
  ];

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMessages((data || []) as ContactMessage[]);
    } catch (error: any) {
      toast({
        title: "خطأ في تحميل الرسائل",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateMessageStatus = async (id: string, newStatus: string, adminResponse?: string) => {
    try {
      const updateData: any = { status: newStatus };
      if (adminResponse !== undefined) {
        updateData.admin_response = adminResponse;
      }

      const { error } = await supabase
        .from('contact_messages')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      setMessages(messages.map(msg => 
        msg.id === id 
          ? { ...msg, status: newStatus as any, admin_response: adminResponse || msg.admin_response }
          : msg
      ));

      toast({
        title: "تم تحديث حالة الرسالة",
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

  const openMessageDialog = (message: ContactMessage) => {
    setSelectedMessage(message);
    setResponse(message.admin_response || "");
    setDialogOpen(true);
  };

  const filteredMessages = messages.filter(msg => {
    const matchesSearch = 
      msg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (msg.service || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || msg.status === statusFilter;
    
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
        <title>إدارة رسائل الاتصال - لوحة التحكم</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">إدارة رسائل الاتصال</h1>
          <p className="text-muted-foreground">مراجعة والرد على رسائل العملاء</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statusOptions.slice(1).map((status) => {
            const count = messages.filter(msg => msg.status === status.value).length;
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
                    placeholder="البحث في الرسائل..."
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

        {/* Messages Table */}
        <Card>
          <CardHeader>
            <CardTitle>رسائل العملاء ({filteredMessages.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-muted-foreground">جاري تحميل الرسائل...</p>
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">لا توجد رسائل</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">المرسل</TableHead>
                      <TableHead className="text-right">الخدمة</TableHead>
                      <TableHead className="text-right">الرسالة</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">تاريخ الإرسال</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMessages.map((message) => (
                      <TableRow key={message.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{message.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {message.email}
                            </div>
                            {message.phone && (
                              <div className="text-sm text-muted-foreground">
                                {message.phone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {message.service ? (
                            <Badge variant="outline">{message.service}</Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">غير محدد</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs truncate">
                            {message.message}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(message.status)}
                        </TableCell>
                        <TableCell>
                          {new Date(message.created_at).toLocaleDateString('ar-SA')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 justify-end">
                            <Button
                              variant="ghost" 
                              size="sm"
                              onClick={() => openMessageDialog(message)}
                              className="hover:bg-accent/10 hover:scale-110 active:scale-95 transition-all"
                              title="عرض التفاصيل"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => openMessageDialog(message)}
                              className="hover:bg-accent/10 hover:scale-110 active:scale-95 transition-all"
                              title="الرد على الرسالة"
                            >
                              <Reply className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => updateMessageStatus(message.id, 'closed')}
                              className="text-green-600 hover:bg-green-50 hover:scale-110 active:scale-95 transition-all"
                              title="إغلاق الرسالة"
                            >
                              <CheckCircle className="h-4 w-4" />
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

        {/* Message Details Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            {selectedMessage && (
              <>
                <DialogHeader>
                  <DialogTitle>تفاصيل الرسالة</DialogTitle>
                  <DialogDescription>
                    رسالة من {selectedMessage.name}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                  {/* Sender Info */}
                  <div>
                    <h4 className="font-semibold mb-3">معلومات المرسل</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><strong>الاسم:</strong> {selectedMessage.name}</div>
                      <div><strong>البريد:</strong> {selectedMessage.email}</div>
                      {selectedMessage.phone && (
                        <div><strong>الهاتف:</strong> {selectedMessage.phone}</div>
                      )}
                      {selectedMessage.service && (
                        <div><strong>الخدمة المطلوبة:</strong> {selectedMessage.service}</div>
                      )}
                    </div>
                  </div>

                  {/* Original Message */}
                  <div>
                    <h4 className="font-semibold mb-3">نص الرسالة</h4>
                    <div className="bg-muted p-4 rounded-lg text-sm whitespace-pre-wrap">
                      {selectedMessage.message}
                    </div>
                  </div>

                  {/* Previous Response */}
                  {selectedMessage.admin_response && (
                    <div>
                      <h4 className="font-semibold mb-3">الرد السابق</h4>
                      <div className="bg-blue-50 p-4 rounded-lg text-sm">
                        {selectedMessage.admin_response}
                      </div>
                    </div>
                  )}

                  {/* Status & Response */}
                  <div>
                    <h4 className="font-semibold mb-3">حالة الرسالة والرد</h4>
                    <div className="space-y-4">
                      <Select
                        value={selectedMessage.status}
                        onValueChange={(value) => setSelectedMessage({
                          ...selectedMessage,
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
                        <label className="block text-sm font-medium mb-2">الرد على الرسالة</label>
                        <Textarea
                          value={response}
                          onChange={(e) => setResponse(e.target.value)}
                          placeholder="اكتب ردك على الرسالة هنا..."
                          rows={4}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button
                          onClick={() => updateMessageStatus(
                            selectedMessage.id,
                            selectedMessage.status,
                            response
                          )}
                          className="bg-primary hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all"
                        >
                          حفظ الرد
                        </Button>
                        <Button
                          onClick={() => updateMessageStatus(selectedMessage.id, 'responded', response)}
                          variant="outline"
                          className="hover:scale-105 active:scale-95 transition-all"
                        >
                          حفظ وتحديد كـ "تم الرد"
                        </Button>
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