import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, Euro } from "lucide-react";

interface ServiceCardProps {
  service: {
    id: string;
    title: string;
    description: string;
    image: string;
    category: string;
    price: string;
    duration: string;
    features: string[];
  };
}

export default function ServiceCard({ service }: ServiceCardProps) {
  return (
    <article className="group bg-card rounded-2xl shadow-soft border border-border overflow-hidden hover:shadow-xl hover:-translate-y-2 transition-all duration-500">
      {/* Image */}
      <div className="relative overflow-hidden h-48">
        <img 
          src={service.image} 
          alt={service.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-4 left-4">
          <Badge 
            variant="secondary" 
            className="bg-primary/90 text-primary-foreground backdrop-blur-sm"
          >
            {service.category}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
          {service.title}
        </h3>
        
        <p className="text-muted-foreground mb-4 leading-relaxed">
          {service.description}
        </p>

        {/* Features */}
        <ul className="space-y-1 mb-6">
          {service.features.slice(0, 3).map((feature, index) => (
            <li key={index} className="text-sm text-foreground flex items-center">
              <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2 flex-shrink-0" />
              {feature}
            </li>
          ))}
        </ul>

        {/* Price & Duration */}
        <div className="flex items-center justify-between mb-4 text-sm text-secondary">
          <div className="flex items-center">
            <Euro className="h-4 w-4 mr-1" />
            <span>Ab {service.price}</span>
          </div>
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            <span>{service.duration}</span>
          </div>
        </div>

        {/* CTA Button */}
        <Button 
          className="w-full group/btn bg-gradient-primary hover:scale-105 active:scale-95 transition-all duration-300"
          size="lg"
          onClick={() => {
            const contactSection = document.getElementById('kontakt');
            if (contactSection) {
              contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
        >
          Jetzt anfragen
          <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
        </Button>
      </div>
    </article>
  );
}