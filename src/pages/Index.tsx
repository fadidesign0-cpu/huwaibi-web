import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import FilterTabs from "@/components/FilterTabs";
import ServiceGrid from "@/components/ServiceGrid";
import FeaturedCarousel from "@/components/FeaturedCarousel";
import ContactForm from "@/components/ContactForm";
import { JobApplicationForm } from "@/components/JobApplicationForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Users, ArrowLeft } from "lucide-react";
const Index = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [showJobApplication, setShowJobApplication] = useState(false);
  return <main className="min-h-screen bg-background font-inter">
      <Helmet>
        <title>HUWAIBI - Professionelle Reinigungsdienstleistungen | Einfach Sauber</title>
        <meta name="description" content="HUWAIBI bietet professionelle Büro- und Sonderreinigung in Deutschland. Nachhaltig, zuverlässig und transparent — einfach sauber. Kostenlose Beratung verfügbar." />
        <meta name="keywords" content="HUWAIBI, Reinigungsfirma, Büroreinigung, Fensterreinigung, Eco-Reinigung, Deutschland, einfach sauber" />
        <link rel="canonical" href="https://huwaibi-reinigung.de" />
        
        {/* Open Graph */}
        <meta property="og:title" content="HUWAIBI - Professionelle Reinigungsdienstleistungen | Einfach Sauber" />
        <meta property="og:description" content="HUWAIBI bietet nachhaltige, zuverlässige Reinigungsdienstleistungen für Büros, Praxen und Sonderreinigungen in Deutschland." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://huwaibi-reinigung.de" />

        {/* JSON-LD Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "name": "HUWAIBI Reinigung",
          "description": "Professionelle Reinigungsdienstleistungen in Deutschland - Einfach Sauber",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Hauptstraße 123",
            "addressLocality": "Berlin",
            "postalCode": "10115",
            "addressCountry": "DE"
          },
          "telephone": "+49 (0) 30 123 456 78",
          "email": "info@huwaibi-reinigung.de",
          "url": "https://huwaibi-reinigung.de",
          "openingHours": ["Mo-Fr 08:00-18:00", "Sa 09:00-14:00"],
          "serviceArea": "Deutschland",
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "HUWAIBI Reinigungsservices",
            "itemListElement": [{
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": "Büroreinigung",
                "description": "Professionelle Büroreinigung für Unternehmen"
              }
            }, {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": "Fensterreinigung",
                "description": "Kristallklare Fenster von Profis"
              }
            }, {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": "Eco-Reinigung",
                "description": "Umweltfreundliche Reinigung mit biologischen Mitteln"
              }
            }]
          }
        })}
        </script>
      </Helmet>

      <Navbar />

      {/* Hero Section */}
      <section id="home">
        <Hero />
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-secondary/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-primary mb-4">Unsere Dienstleistungen</h2>
            <p className="text-lg text-primary/80 max-w-2xl mx-auto">
              Von der regelmäßigen Büroreinigung bis zur Spezialreinigung — wir bieten maßgeschneiderte Lösungen für jeden Bedarf.
            </p>
          </div>
          <FilterTabs activeFilter={activeFilter} onFilterChange={setActiveFilter} />
          <ServiceGrid filter={activeFilter} />
        </div>
      </section>

      {/* Featured Transformations */}
      <section id="about" className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-primary mb-4">Transformationen</h2>
            <p className="text-lg text-primary/80">Sehen Sie selbst, wie wir Räume verwandeln</p>
          </div>
          <FeaturedCarousel />
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="bg-gradient-soft">
        <ContactForm />
      </section>

      {/* Job Application Section */}
      {showJobApplication ? <JobApplicationForm onBack={() => setShowJobApplication(false)} onSuccess={() => {
      setShowJobApplication(false);
      // You can add a success toast here if needed
    }} /> : <section id="careers" className="py-20 bg-primary text-primary-foreground">
          <div className="max-w-4xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">
                Werden Sie Teil des HUWAIBI Teams
              </h2>
              <p className="text-xl opacity-90 max-w-2xl mx-auto">
                Du suchst einen Job, der Sinn macht? Bei HUWAIBI sorgen wir gemeinsam dafür, 
                dass Menschen in sauberen und gesunden Umgebungen arbeiten können — einfach sauber.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <Card className="bg-primary-foreground/95 border-accent/20">
                <CardHeader>
                  <CardTitle className="text-primary flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-accent" />
                    Vielfältige Karrieremöglichkeiten
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-primary/80 mb-4">
                    Wir bieten Arbeitsplätze im Bereich Reinigung und Wartung in einem professionellen Arbeitsumfeld mit flexiblen Arbeitszeiten
                  </p>
                  <ul className="space-y-2 text-sm text-primary/70">
                    <li>• Büro- und Geschäftsgebäudereinigung</li>
                    <li>• Fenster- und Fassadenreinigung</li>
                    <li>• Umweltfreundliche Reinigung</li>
                    <li>• Allgemeine Wartungsarbeiten</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-primary-foreground/95 border-accent/20">
                <CardHeader>
                  <CardTitle className="text-primary flex items-center gap-2">
                    <Users className="h-5 w-5 text-accent" />
                    Vorteile bei HUWAIBI
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-primary/80 mb-4">
                    Wir schätzen unsere Mitarbeiter und bieten ihnen ein hervorragendes Arbeitsumfeld mit Wachstums- und Entwicklungsmöglichkeiten
                  </p>
                  <ul className="space-y-2 text-sm text-primary/70">
                    <li>• Wettbewerbsfähiges Gehalt und Leistungsprämien</li>
                    <li>• Umfassende Krankenversicherung</li>
                    <li>• Kontinuierliche Schulungen und Entwicklungskurse</li>
                    <li>• Flexible Arbeitszeiten</li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            <div className="text-center">
              <Button onClick={() => setShowJobApplication(true)} variant="accent" size="lg" className="font-semibold">
                <Briefcase className="mr-2 h-5 w-5" />
                Jetzt Lebenslauf senden
              </Button>
              <p className="text-sm opacity-70 mt-4">
                Oder durchsuchen Sie <a href="/careers" className="text-white hover:text-white/80">derzeit verfügbare Stellen</a>
              </p>
            </div>
          </div>
        </section>}

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4 text-slate-50">HUWAIBI</h3>
              <p className="text-sm opacity-80 mb-4">EINFACH SAUBER</p>
              <p className="text-primary-foreground/70 text-sm">
                Professionelle Reinigungsdienstleistungen für eine saubere Zukunft — 
                nachhaltig, zuverlässig, transparent.
              </p>
              <p className="text-primary-foreground/60 text-xs mt-4">
                Gegründet 2025
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Services</h4>
              <ul className="space-y-1 text-sm text-primary-foreground/80">
                <li>Büroreinigung</li>
                <li>Fensterreinigung</li>
                <li>Haushaltsreinigung</li>
                <li>Eco-Reinigung</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Karriere</h4>
              <ul className="space-y-1 text-sm text-primary-foreground/80">
                <li><a href="/careers" className="hover:text-accent transition-colors">Stellenangebote</a></li>
                <li><a href="/careers" className="hover:text-accent transition-colors">Jobs Berlin</a></li>
                <li><a href="/careers" className="hover:text-accent transition-colors">Bei uns arbeiten</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Rechtliches</h4>
              <ul className="space-y-1 text-sm text-primary-foreground/80">
                <li><a href="https://www.bklean.de/AGB" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">AGB</a></li>
                <li><a href="https://www.bklean.de/Datenschutz" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">Datenschutz</a></li>
                <li><a href="https://www.bklean.de/Impressum" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">Impressum</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">
            </h4>
              <ul className="space-y-2 text-sm text-primary-foreground/80">
                <li className="flex items-center gap-2">
                  <span className="font-medium">Betriebsnummer bei der Handwerkskammer für Nürnberg: 158571</span>
                </li>
                
                <li>
                  
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-sm text-primary-foreground/60">
            <p>&copy; 2025 HUWAIBI Reinigung GmbH. Alle Rechte vorbehalten.</p>
          </div>
        </div>
      </footer>
    </main>;
};
export default Index;