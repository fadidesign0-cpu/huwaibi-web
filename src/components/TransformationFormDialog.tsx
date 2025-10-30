import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface TransformationFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transformation?: any;
  onSuccess: () => void;
}

export function TransformationFormDialog({ open, onOpenChange, transformation, onSuccess }: TransformationFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    before_image: "",
    after_image: "",
    location: "",
    project_date: "",
    is_active: true,
    sort_order: 0
  });

  useEffect(() => {
    if (transformation) {
      setFormData({
        title: transformation.title || "",
        description: transformation.description || "",
        before_image: transformation.before_image || "",
        after_image: transformation.after_image || "",
        location: transformation.location || "",
        project_date: transformation.project_date || "",
        is_active: transformation.is_active ?? true,
        sort_order: transformation.sort_order || 0
      });
    } else {
      setFormData({
        title: "",
        description: "",
        before_image: "",
        after_image: "",
        location: "",
        project_date: "",
        is_active: true,
        sort_order: 0
      });
    }
  }, [transformation, open]);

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

      if (!formData.before_image || !formData.after_image) {
        toast({
          title: "خطأ في التحقق",
          description: "الصور قبل وبعد مطلوبة",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      if (transformation) {
        const { error } = await supabase
          .from('transformations')
          .update(formData)
          .eq('id', transformation.id);

        if (error) throw error;

        toast({
          title: "تم التحديث بنجاح",
          description: "تم تحديث المشروع بنجاح"
        });
      } else {
        const { error } = await supabase
          .from('transformations')
          .insert([formData]);

        if (error) throw error;

        toast({
          title: "تمت الإضافة بنجاح",
          description: "تم إضافة المشروع بنجاح"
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
            {transformation ? "تعديل المشروع" : "إضافة مشروع جديد"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">عنوان المشروع *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
              placeholder="مثال: تحول مكتب شركة التقنية"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">وصف المشروع</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="وصف تفصيلي للمشروع والنتائج المحققة"
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="before_image">رابط صورة قبل *</Label>
            <Input
              id="before_image"
              value={formData.before_image}
              onChange={(e) => setFormData(prev => ({ ...prev, before_image: e.target.value }))}
              required
              placeholder="https://example.com/before.jpg"
              dir="ltr"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="after_image">رابط صورة بعد *</Label>
            <Input
              id="after_image"
              value={formData.after_image}
              onChange={(e) => setFormData(prev => ({ ...prev, after_image: e.target.value }))}
              required
              placeholder="https://example.com/after.jpg"
              dir="ltr"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location">الموقع</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                placeholder="الرياض، السعودية"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project_date">تاريخ المشروع</Label>
              <Input
                id="project_date"
                type="date"
                value={formData.project_date}
                onChange={(e) => setFormData(prev => ({ ...prev, project_date: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sort_order">ترتيب العرض</Label>
            <Input
              id="sort_order"
              type="number"
              value={formData.sort_order}
              onChange={(e) => setFormData(prev => ({ ...prev, sort_order: parseInt(e.target.value) || 0 }))}
              placeholder="0"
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
                transformation ? "تحديث" : "إضافة"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
