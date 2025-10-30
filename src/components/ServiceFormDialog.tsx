import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface ServiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: any;
  onSuccess: () => void;
}

export function ServiceFormDialog({ open, onOpenChange, service, onSuccess }: ServiceFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    short_description: "",
    description: "",
    category: "office",
    price: "",
    duration: "",
    features: [] as string[],
    image_url: "",
    is_active: true
  });

  useEffect(() => {
    if (service) {
      setFormData({
        title: service.title || "",
        slug: service.slug || "",
        short_description: service.short_description || "",
        description: service.description || "",
        category: service.category || "office",
        price: service.price || "",
        duration: service.duration || "",
        features: service.features || [],
        image_url: service.image_url || "",
        is_active: service.is_active ?? true
      });
    } else {
      setFormData({
        title: "",
        slug: "",
        short_description: "",
        description: "",
        category: "office",
        price: "",
        duration: "",
        features: [],
        image_url: "",
        is_active: true
      });
    }
  }, [service, open]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[\u0600-\u06FF\s]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const handleTitleChange = (title: string) => {
    setFormData(prev => ({
      ...prev,
      title,
      slug: generateSlug(title)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Basic validation
      if (!formData.title || formData.title.trim().length < 5) {
        toast({
          title: "خطأ في التحقق",
          description: "العنوان يجب أن يكون 5 أحرف على الأقل",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      if (!formData.short_description || formData.short_description.trim().length === 0) {
        toast({
          title: "خطأ في التحقق",
          description: "الوصف المختصر مطلوب",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      if (!formData.description || formData.description.trim().length < 20) {
        toast({
          title: "خطأ في التحقق",
          description: "الوصف يجب أن يكون 20 حرفاً على الأقل",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      if (service) {
        const { error } = await supabase
          .from('services')
          .update(formData)
          .eq('id', service.id);

        if (error) throw error;

        toast({
          title: "تم التحديث بنجاح",
          description: "تم تحديث الخدمة بنجاح"
        });
      } else {
        const { error } = await supabase
          .from('services')
          .insert([formData]);

        if (error) throw error;

        toast({
          title: "تمت الإضافة بنجاح",
          description: "تمت إضافة الخدمة بنجاح"
        });
      }

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "حدث خطأ",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle>
            {service ? "تعديل الخدمة" : "إضافة خدمة جديدة"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">عنوان الخدمة *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              required
              placeholder="مثال: تنظيف المكاتب الشامل"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">الرابط (Slug)</Label>
            <Input
              id="slug"
              value={formData.slug}
              onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
              required
              placeholder="office-cleaning"
              dir="ltr"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">الفئة *</Label>
            <Select 
              value={formData.category} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="office">تنظيف المكاتب</SelectItem>
                <SelectItem value="home">تنظيف المنازل</SelectItem>
                <SelectItem value="windows">تنظيف النوافذ</SelectItem>
                <SelectItem value="eco">التنظيف البيئي</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="short_description">وصف مختصر *</Label>
            <Input
              id="short_description"
              value={formData.short_description}
              onChange={(e) => setFormData(prev => ({ ...prev, short_description: e.target.value }))}
              required
              placeholder="وصف قصير للخدمة"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف الكامل *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              required
              placeholder="وصف تفصيلي للخدمة"
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">السعر</Label>
              <Input
                id="price"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                placeholder="299 ريال"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">المدة</Label>
              <Input
                id="duration"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                placeholder="2-3 ساعات"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image_url">رابط الصورة</Label>
            <Input
              id="image_url"
              value={formData.image_url}
              onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
              placeholder="https://example.com/image.jpg"
              dir="ltr"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="me-2 h-4 w-4 animate-spin" />
                  جاري الحفظ...
                </>
              ) : (
                service ? "تحديث" : "إضافة"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
