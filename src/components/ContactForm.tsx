import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Mail, Phone, Clock, Send, CheckCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { contactMessageSchema } from "@/lib/validations";

export default function ContactForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: '',
    area: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate with Zod schema for security
    const validation = contactMessageSchema.safeParse({
      name: formData.name,
      email: formData.email,
      phone: formData.phone || undefined,
      service_interest: formData.service || undefined,
      message: formData.message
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

    setIsSubmitting(true);
    
    try {
      // Use validated data for security
      const { error } = await supabase
        .from('contact_messages')
        .insert({
          name: validation.data.name,
          email: validation.data.email,
          phone: validation.data.phone || null,
          service_interest: validation.data.service_interest || null,
          message: validation.data.message,
          status: 'new'
        });

      if (error) throw error;

      toast({
        title: "Anfrage gesendet!",
        description: "Wir melden uns innerhalb von 24 Stunden bei Ihnen.",
      });
      
      setFormData({ name: '', email: '', phone: '', service: '', message: '', area: '' });
    } catch (error: any) {
      toast({
        title: "Fehler beim Senden",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <section className="py-16" id="kontakt">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-primary mb-4">
            Kontaktieren Sie uns
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Lassen Sie uns gemeinsam die perfekte Reinigungslösung für Ihre Bedürfnisse finden
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div className="lg:col-span-1">
            <Card className="shadow-soft border-border">
              <CardHeader>
                <CardTitle className="text-primary">Kontakt Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Adresse</h4>
                    <p className="text-muted-foreground text-sm">
                      Hauptstraße 123<br />
                      10115 Berlin, Deutschland
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Telefon</h4>
                    <p className="text-muted-foreground text-sm">+49 (0) 176 30766529</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">E-Mail</h4>
                    <p className="text-muted-foreground text-sm">info@gluwabiy-reinigung.de</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Öffnungszeiten</h4>
                    <p className="text-muted-foreground text-sm">
                      Mo-Fr: 8:00 - 18:00<br />
                      Sa: 9:00 - 14:00<br />
                      So: Nach Vereinbarung
                    </p>
                  </div>
                </div>

                {/* Trust indicators */}
                <div className="bg-soft-beige rounded-lg p-4 mt-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="h-4 w-4 text-accent" />
                    <span className="text-sm font-medium text-primary">Kostenlose Beratung</span>
                  </div>
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="h-4 w-4 text-accent" />
                    <span className="text-sm font-medium text-primary">24h Rückruf-Garantie</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-accent" />
                    <span className="text-sm font-medium text-primary">Unverbindliches Angebot</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-soft border-border">
              <CardHeader>
                <CardTitle className="text-primary">Jetzt Angebot anfordern</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Name *</Label>
                      <Input
                        id="name"
                        placeholder="Ihr vollständiger Name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="mt-1"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">E-Mail *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="ihre.email@beispiel.de"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="mt-1"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone">Telefon</Label>
                      <Input
                        id="phone"
                        placeholder="+49 (0) 30 ..."
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="service">Gewünschter Service</Label>
                      <Input
                        id="service"
                        placeholder="z.B. Büroreinigung, Fensterputz..."
                        value={formData.service}
                        onChange={(e) => handleInputChange('service', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="message">Nachricht *</Label>
                    <Textarea
                      id="message"
                      placeholder="Beschreiben Sie uns Ihre Anforderungen..."
                      value={formData.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      className="mt-1 min-h-32"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="area">Zu reinigende Fläche (in m²)</Label>
                    <Input
                      id="area"
                      type="number"
                      placeholder="z.B. 100"
                      value={formData.area}
                      onChange={(e) => handleInputChange('area', e.target.value)}
                      className="mt-1"
                      min="1"
                    />
                  </div>

                  <div className="text-sm text-muted-foreground">
                    * Pflichtfelder. Ihre Daten werden vertraulich behandelt und nicht an Dritte weitergegeben.
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full md:w-auto bg-primary hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all duration-300 shadow-button"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Wird gesendet...
                      </div>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Anfrage senden
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}