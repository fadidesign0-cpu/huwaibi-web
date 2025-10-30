import { Helmet } from "react-helmet-async";
import { AlertCircle, Mail, Phone } from "lucide-react";

const MaintenanceMode = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <Helmet>
        <title>Wartungsarbeiten - HUWAIBI Reinigung</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="max-w-2xl w-full">
        <div className="bg-card border border-border rounded-2xl shadow-elegant p-8 md:p-12 text-center">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-primary" />
            </div>
          </div>

          {/* Main Message */}
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Wartungsarbeiten
          </h1>
          
          <p className="text-lg text-muted-foreground mb-8">
            Unsere Website befindet sich derzeit in Wartung. Wir werden in Kürze wieder für Sie da sein.
          </p>

          {/* Contact Information */}
          <div className="border-t border-border pt-8 mt-8">
            <p className="text-sm text-muted-foreground mb-6">
              Für dringende Anfragen können Sie uns direkt kontaktieren:
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="mailto:info@huwaibi-reinigung.de" 
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-all"
              >
                <Mail className="w-5 h-5" />
                <span>info@huwaibi-reinigung.de</span>
              </a>
              
              <a 
                href="tel:+4903012345678" 
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-all"
              >
                <Phone className="w-5 h-5" />
                <span>+49 (0) 30 123 456 78</span>
              </a>
            </div>
          </div>

          {/* Company Name */}
          <div className="mt-8 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">HUWAIBI Reinigung</strong>
              <br />
              Professionelle Reinigungsdienste in Berlin
            </p>
          </div>
        </div>

        {/* Footer Note */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          Vielen Dank für Ihr Verständnis
        </p>
      </div>
    </div>
  );
};

export default MaintenanceMode;
