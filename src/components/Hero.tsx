import { Button } from "@/components/ui/button";
import { ArrowRight, Phone, Star, Award, Clock, Leaf } from "lucide-react";
import heroImage from "@/assets/hero-cleaning.jpg";

export default function Hero() {
  return (
    <section className="relative min-h-screen bg-gradient-hero overflow-hidden font-inter">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroImage} 
          alt="Professional office cleaning service"
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0" style={{ background: 'var(--gradient-hero-overlay)' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-20">
        <div className="max-w-4xl">
          {/* Trust indicators */}
          <div className="flex items-center gap-6 mb-8">
            <div className="flex items-center gap-1 text-accent">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-current" />
              ))}
            </div>
            <span className="text-sm text-primary-foreground font-medium">Über 500+ zufriedene Kunden</span>
          </div>

          {/* Main headline */}
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 leading-tight">
            HUWAIBI
            <span className="block text-4xl md:text-6xl text-primary drop-shadow-[0_2px_15px_rgba(180,210,70,0.9)] mt-2 font-semibold">
              EINFACH SAUBER
            </span>
          </h1>

          {/* Tagline */}
          <p className="text-xl text-white/95 mb-10 max-w-3xl leading-relaxed font-medium">
            Professionelle Reinigungsdienstleistungen für Büros, Praxen und Sonderreinigungen. 
            Nachhaltig, zuverlässig und transparent — überall in Deutschland.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mb-16">
            <Button 
              variant="lime"
              size="lg"
              className="text-lg px-10 py-4 font-semibold group hover:scale-105 active:scale-95 transition-all duration-300"
              onClick={() => {
                const contactSection = document.getElementById('kontakt');
                contactSection?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Kostenloses Angebot
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-2 border-primary/40 text-white hover:bg-primary/20 hover:border-primary active:scale-95 transition-all duration-300 text-lg px-10 py-4 font-semibold bg-white/10 backdrop-blur-sm"
              asChild
            >
              <a href="tel:+4917630766529">
                <Phone className="mr-2 h-5 w-5" />
                +49 (0) 176 30766529
              </a>
            </Button>
          </div>

          {/* Key benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
            <div className="bg-white/98 backdrop-blur-sm rounded-2xl p-8 border-2 border-primary/30 shadow-soft hover:shadow-logo hover:scale-105 hover:border-primary transition-all duration-300">
              <Leaf className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-bold text-primary mb-3 text-xl">Eco-Friendly</h3>
              <p className="text-sm text-foreground/75 leading-relaxed">Umweltfreundliche Reinigungsmittel für eine saubere und nachhaltige Zukunft</p>
            </div>
            <div className="bg-white/98 backdrop-blur-sm rounded-2xl p-8 border-2 border-primary/30 shadow-soft hover:shadow-logo hover:scale-105 hover:border-primary transition-all duration-300">
              <Award className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-bold text-primary mb-3 text-xl">Zertifiziert</h3>
              <p className="text-sm text-foreground/75 leading-relaxed">Professionell geschultes Team mit höchster Qualitätsgarantie und Zertifizierung</p>
            </div>
            <div className="bg-white/98 backdrop-blur-sm rounded-2xl p-8 border-2 border-primary/30 shadow-soft hover:shadow-logo hover:scale-105 hover:border-primary transition-all duration-300">
              <Clock className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-bold text-primary mb-3 text-xl">24/7 Service</h3>
              <p className="text-sm text-foreground/75 leading-relaxed">Flexible Termine auch außerhalb der Geschäftszeiten — einfach sauber, immer verfügbar</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}