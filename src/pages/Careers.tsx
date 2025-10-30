import { Helmet } from "react-helmet-async";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Users, Award, Target, Heart } from "lucide-react";
import { JobApplicationForm } from "@/components/JobApplicationForm";
import { useToast } from "@/hooks/use-toast";

interface JobOpening {
  id: string;
  title: string;
  department: string;
  description: string;
  requirements: string;
  location: string;
  employment_type: string;
  salary_range: string;
  created_at: string;
}

export default function Careers() {
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobOpening | null>(null);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('job_openings')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error: any) {
      toast({
        title: "Fehler beim Laden der Stellenausschreibungen",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = (job: JobOpening) => {
    setSelectedJob(job);
    setShowApplicationForm(true);
  };

  if (showApplicationForm && selectedJob) {
    return (
      <JobApplicationForm
        job={selectedJob}
        onBack={() => setShowApplicationForm(false)}
        onSuccess={() => {
          setShowApplicationForm(false);
          toast({
            title: "Ihre Bewerbung wurde erfolgreich gesendet!",
            description: "Wir melden uns bald bei Ihnen"
          });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Karriere - Gluwabiy Reinigung</title>
        <meta name="description" content="Werden Sie Teil des Gluwabiy Teams und arbeiten Sie für das beste Reinigungsunternehmen in Berlin. Flexible Arbeitszeiten und hervorragendes Arbeitsklima." />
        <meta name="keywords" content="Karriere, Jobs, Reinigung, Berlin, Arbeitsplätze, Stellenangebote" />
      </Helmet>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary to-primary-foreground text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Werden Sie Teil unseres Teams</h1>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Wir suchen außergewöhnliche Menschen, die sich unserem Gluwabiy-Team anschließen möchten. 
            Entdecken Sie verfügbare Chancen und werden Sie Teil unserer Erfolgsgeschichte.
          </p>
          <div className="flex justify-center items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              <span>Vielfältiges Team</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              <span>Kontinuierliche Weiterbildung</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              <span>Hervorragendes Arbeitsklima</span>
            </div>
          </div>
        </div>
      </section>

      {/* Company Values */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Warum Gluwabiy?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <Target className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-4">Klare Vision</h3>
                <p className="text-muted-foreground">
                  Wir streben danach, Marktführer im Bereich nachhaltiger und innovativer Reinigungsdienstleistungen zu sein
                </p>
              </CardContent>
            </Card>
            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-4">Starkes Team</h3>
                <p className="text-muted-foreground">
                  Wir glauben an die Kraft der Teamarbeit und schätzen den Beitrag jedes Einzelnen im Team
                </p>
              </CardContent>
            </Card>
            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <Award className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-4">Berufliche Entwicklung</h3>
                <p className="text-muted-foreground">
                  Wir bieten kontinuierliche Schulungs- und Entwicklungsmöglichkeiten für alle Teammitglieder
                </p>
              </CardContent>
             </Card>
          </div>
        </div>
      </section>

      {/* Job Openings */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Aktuelle Stellenausschreibungen</h2>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-muted-foreground">Stellenausschreibungen werden geladen...</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-16">
              <h3 className="text-xl font-semibold mb-4">Derzeit sind keine Stellen verfügbar</h3>
              <p className="text-muted-foreground mb-6">
                Sie können uns gerne Ihren Lebenslauf senden, und wir melden uns bei Ihnen, wenn passende Stellen verfügbar sind
              </p>
              <Button 
                onClick={() => setShowApplicationForm(true)}
                className="bg-primary hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all duration-300"
              >
                Lebenslauf senden
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 max-w-4xl mx-auto">
              {jobs.map((job) => (
                <Card key={job.id} className="p-6 hover:shadow-lg transition-shadow">
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                      <div>
                        <h3 className="text-xl font-semibold mb-2">{job.title}</h3>
                        <div className="flex flex-wrap gap-2 mb-2">
                          <Badge variant="secondary">{job.department}</Badge>
                          <Badge variant="outline" className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {job.location}
                          </Badge>
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {job.employment_type === 'full-time' ? 'Vollzeit' : 'Teilzeit'}
                          </Badge>
                        </div>
                        {job.salary_range && (
                          <p className="text-sm text-muted-foreground font-medium">
                            Gehalt: {job.salary_range}
                          </p>
                        )}
                      </div>
                      <Button 
                        onClick={() => handleApplyClick(job)}
                        className="mt-4 md:mt-0 bg-primary hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all duration-300"
                      >
                        Jetzt bewerben
                      </Button>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">Stellenbeschreibung:</h4>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {job.description}
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-2">Anforderungen:</h4>
                        <div className="text-muted-foreground text-sm leading-relaxed">
                          {job.requirements.split('،').map((req, index) => (
                            <div key={index} className="flex items-start gap-2 mb-1">
                              <span className="text-primary mt-1.5">•</span>
                              <span>{req.trim()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Nicht die richtige Stelle gefunden?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Senden Sie uns Ihren Lebenslauf und wir melden uns bei Ihnen, wenn passende Positionen verfügbar sind
          </p>
          <Button 
            onClick={() => setShowApplicationForm(true)}
            variant="secondary"
            size="lg"
            className="hover:scale-105 active:scale-95 transition-all duration-300"
          >
            Lebenslauf senden
          </Button>
        </div>
      </section>
    </div>
  );
}