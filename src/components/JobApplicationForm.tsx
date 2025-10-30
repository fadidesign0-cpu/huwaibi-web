import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Upload, FileText, User, Mail, Phone, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { jobApplicationSchema } from "@/lib/validations";

interface JobApplicationFormProps {
  job?: {
    id: string;
    title: string;
    department: string;
  };
  onBack: () => void;
  onSuccess: () => void;
}

export function JobApplicationForm({ job, onBack, onSuccess }: JobApplicationFormProps) {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    experience_years: 0,
    education: '',
    cover_letter: '',
    agreed_to_terms: false
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Verify MIME type for security (more secure than extension check)
      const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      
      if (!allowedMimeTypes.includes(file.type)) {
        toast({
          title: "Nicht unterstützter Dateityp",
          description: "Bitte laden Sie nur PDF- oder Word-Dateien hoch",
          variant: "destructive"
        });
        return;
      }

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Datei ist zu groß",
          description: "Bitte laden Sie eine Datei kleiner als 5 MB hoch",
          variant: "destructive"
        });
        return;
      }

      setCvFile(file);
    }
  };

  const uploadCV = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `cvs/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('applications')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Return path instead of public URL for security
      // Admin will use signed URLs to access CVs
      return filePath;
    } catch (error: any) {
      console.error('Error uploading CV:', error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.agreed_to_terms) {
      toast({
        title: "Zustimmung zu den Bedingungen erforderlich",
        description: "Bitte stimmen Sie den Datenschutzbestimmungen zu, um fortzufahren",
        variant: "destructive"
      });
      return;
    }

    // Validate form data with Zod for security
    const validation = jobApplicationSchema.safeParse({
      job_id: job?.id,
      full_name: formData.full_name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      experience_years: formData.experience_years || 0,
      education: formData.education,
      cover_letter: formData.cover_letter || '',
      cv_url: '' // Will be updated after upload
    });

    if (!validation.success) {
      const firstError = validation.error.errors[0];
      toast({
        title: "Validierungsfehler",
        description: firstError.message,
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      let cvPath = null;
      if (cvFile) {
        cvPath = await uploadCV(cvFile);
        if (!cvPath) {
          throw new Error('Fehler beim Hochladen des Lebenslaufs');
        }
      }

      // Use validated data for security
      const applicationData = {
        job_id: validation.data.job_id || null,
        full_name: validation.data.full_name,
        email: validation.data.email,
        phone: validation.data.phone,
        address: validation.data.address,
        experience_years: validation.data.experience_years || 0,
        education: validation.data.education,
        cover_letter: validation.data.cover_letter || '',
        cv_url: cvPath // Store path, not public URL for security
      };

      const { error } = await supabase
        .from('job_applications')
        .insert([applicationData]);

      if (error) throw error;

      onSuccess();
    } catch (error: any) {
      toast({
        title: "Fehler beim Senden der Bewerbung",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{job ? `Bewerbung für ${job.title}` : 'Lebenslauf senden'} - Gluwabiy Reinigung</title>
        <meta name="description" content="Bewerben Sie sich für eine Position bei Gluwabiy. Füllen Sie das Formular aus und senden Sie Ihren Lebenslauf." />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        <Button
          onClick={onBack}
          variant="ghost"
          className="mb-6 hover:bg-accent"
        >
          <ArrowLeft className="ml-2 h-4 w-4" />
          Zurück zu den Stellenausschreibungen
        </Button>

        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {job ? `Bewerbung für: ${job.title}` : 'Lebenslauf senden'}
              </CardTitle>
              {job && (
                <p className="text-muted-foreground">
                  Abteilung: {job.department}
                </p>
              )}
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    Persönliche Informationen
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="full_name">Vollständiger Name *</Label>
                      <Input
                        id="full_name"
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => handleInputChange('full_name', e.target.value)}
                        required
                        placeholder="Geben Sie Ihren vollständigen Namen ein"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="email">E-Mail-Adresse *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          required
                          placeholder="ihre.email@beispiel.com"
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone">Telefonnummer *</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          required
                          placeholder="+49 30 12345678"
                          className="pl-10"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="address">Adresse *</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="address"
                          type="text"
                          value={formData.address}
                          onChange={(e) => handleInputChange('address', e.target.value)}
                          required
                          placeholder="Berlin, Deutschland"
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Professional Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Berufliche Informationen</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="experience_years">Jahre Berufserfahrung *</Label>
                      <Select onValueChange={(value) => handleInputChange('experience_years', parseInt(value))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Wählen Sie Ihre Berufserfahrung" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Keine Erfahrung</SelectItem>
                          <SelectItem value="1">1 Jahr</SelectItem>
                          <SelectItem value="2">2 Jahre</SelectItem>
                          <SelectItem value="3">3 Jahre</SelectItem>
                          <SelectItem value="4">4 Jahre</SelectItem>
                          <SelectItem value="5">5+ Jahre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="education">Bildungsabschluss *</Label>
                      <Select onValueChange={(value) => handleInputChange('education', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Wählen Sie Ihren Bildungsabschluss" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high-school">Hauptschulabschluss</SelectItem>
                          <SelectItem value="diploma">Mittlere Reife</SelectItem>
                          <SelectItem value="bachelor">Abitur/Bachelor</SelectItem>
                          <SelectItem value="master">Master</SelectItem>
                          <SelectItem value="phd">Promotion</SelectItem>
                          <SelectItem value="other">Sonstiges</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* CV Upload */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Lebenslauf
                  </h3>
                  
                  <div>
                    <Label htmlFor="cv_file">Lebenslauf hochladen (PDF, DOC, DOCX)</Label>
                    <div className="mt-1">
                      <label htmlFor="cv_file" className="cursor-pointer">
                        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                          <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                          {cvFile ? (
                            <p className="text-sm text-primary font-medium">
                              {cvFile.name}
                            </p>
                          ) : (
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Klicken Sie hier, um Ihren Lebenslauf hochzuladen, oder ziehen Sie die Datei hierher
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Maximale Größe: 5 MB
                              </p>
                            </div>
                          )}
                        </div>
                      </label>
                      <input
                        id="cv_file"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>

                {/* Cover Letter */}
                <div>
                  <Label htmlFor="cover_letter">Anschreiben</Label>
                  <Textarea
                    id="cover_letter"
                    value={formData.cover_letter}
                    onChange={(e) => handleInputChange('cover_letter', e.target.value)}
                    placeholder="Schreiben Sie ein kurzes Anschreiben über sich und warum Sie bei uns arbeiten möchten..."
                    rows={4}
                    className="mt-1"
                  />
                </div>

                {/* Terms Agreement */}
                <div className="flex items-start space-x-2 space-x-reverse">
                  <Checkbox
                    id="agreed_to_terms"
                    checked={formData.agreed_to_terms}
                    onCheckedChange={(checked) => handleInputChange('agreed_to_terms', checked)}
                  />
                  <Label htmlFor="agreed_to_terms" className="text-sm leading-relaxed">
                    Ich stimme der Verarbeitung meiner persönlichen Daten gemäß der Datenschutzerklärung zu. 
                    Die Daten werden nur für Einstellungszwecke verwendet und nicht an Dritte weitergegeben.
                  </Label>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading || !formData.agreed_to_terms}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Wird gesendet...
                    </div>
                  ) : (
                    'Bewerbung senden'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}