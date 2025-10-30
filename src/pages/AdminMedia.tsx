import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { AdminLayout } from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Upload, Search, Download, Trash2, Image, FileText, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface MediaFile {
  id: string;
  filename: string;
  original_name: string;
  file_type: string;
  file_size: number;
  url: string;
  folder: string;
  created_at: string;
}

export default function AdminMedia() {
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [folderFilter, setFolderFilter] = useState("all");
  const { toast } = useToast();

  const fetchMediaFiles = async () => {
    try {
      const { data, error } = await supabase
        .from('media_files')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setMediaFiles(data || []);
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
    fetchMediaFiles();
  }, []);

  const handleDeleteFile = async (id: string, filename: string) => {
    if (!confirm(`هل أنت متأكد من حذف الملف: ${filename}؟`)) return;

    try {
      const { error } = await supabase
        .from('media_files')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      setMediaFiles(prev => prev.filter(f => f.id !== id));
      toast({
        title: "تم الحذف بنجاح",
        description: "تم حذف الملف بنجاح"
      });
    } catch (error: any) {
      toast({
        title: "خطأ في الحذف",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <Image className="h-5 w-5 text-blue-500" />;
    } else if (fileType.startsWith('video/')) {
      return <Video className="h-5 w-5 text-purple-500" />;
    } else {
      return <FileText className="h-5 w-5 text-gray-500" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredFiles = mediaFiles.filter(file => {
    const matchesSearch = file.original_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.filename.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFolder = folderFilter === "all" || file.folder === folderFilter;
    return matchesSearch && matchesFolder;
  });

  const uniqueFolders = [...new Set(mediaFiles.map(f => f.folder))];

  return (
    <AdminLayout>
      <Helmet>
        <title>إدارة الملفات - Gluwabiy Admin</title>
        <meta name="description" content="إدارة وتنظيم ملفات الموقع" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">إدارة الملفات</h1>
            <p className="text-muted-foreground mt-2">
              إدارة وتنظيم جميع ملفات الموقع
            </p>
          </div>
          <Button 
            className="gap-2 hover:scale-105 active:scale-95 transition-all duration-300"
            onClick={() => {
              toast({
                title: "قريباً",
                description: "وظيفة رفع الملفات ستكون متاحة قريباً"
              });
            }}
          >
            <Upload className="h-4 w-4" />
            رفع ملف جديد
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <Image className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">إجمالي الصور</p>
                <p className="text-2xl font-bold">
                  {mediaFiles.filter(f => f.file_type.startsWith('image/')).length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <Video className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">إجمالي الفيديوهات</p>
                <p className="text-2xl font-bold">
                  {mediaFiles.filter(f => f.file_type.startsWith('video/')).length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <FileText className="h-8 w-8 text-gray-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">إجمالي الملفات</p>
                <p className="text-2xl font-bold">{mediaFiles.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <Upload className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">الحجم الإجمالي</p>
                <p className="text-2xl font-bold">
                  {formatFileSize(mediaFiles.reduce((sum, f) => sum + f.file_size, 0))}
                </p>
              </div>
            </CardContent>
          </Card>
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
                  placeholder="البحث في الملفات..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
              <select
                value={folderFilter}
                onChange={(e) => setFolderFilter(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">جميع المجلدات</option>
                {uniqueFolders.map(folder => (
                  <option key={folder} value={folder}>
                    {folder}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الملفات ({filteredFiles.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground mt-2">جاري التحميل...</p>
              </div>
            ) : filteredFiles.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">لا توجد ملفات</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-right p-4 font-semibold">الملف</th>
                      <th className="text-right p-4 font-semibold">النوع</th>
                      <th className="text-right p-4 font-semibold">الحجم</th>
                      <th className="text-right p-4 font-semibold">المجلد</th>
                      <th className="text-right p-4 font-semibold">تاريخ الرفع</th>
                      <th className="text-center p-4 font-semibold">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFiles.map((file) => (
                      <tr key={file.id} className="border-b hover:bg-muted/50">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            {getFileIcon(file.file_type)}
                            <div>
                              <p className="font-medium truncate max-w-xs">{file.original_name}</p>
                              <p className="text-xs text-muted-foreground truncate max-w-xs">{file.filename}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline">{file.file_type}</Badge>
                        </td>
                        <td className="p-4">{formatFileSize(file.file_size)}</td>
                        <td className="p-4">
                          <Badge variant="secondary">{file.folder}</Badge>
                        </td>
                        <td className="p-4">
                          {new Date(file.created_at).toLocaleDateString('ar-SA')}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => window.open(file.url, '_blank')}
                              className="h-8 w-8 p-0 hover:scale-110 active:scale-95 transition-all duration-200"
                              title="تحميل الملف"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteFile(file.id, file.original_name)}
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:scale-110 active:scale-95 transition-all duration-200"
                              title="حذف الملف"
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
    </AdminLayout>
  );
}