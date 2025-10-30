import { Button } from "@/components/ui/button";
import { Building, Home, Leaf, Sparkles } from "lucide-react";

interface FilterTabsProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

const filters = [
  { id: 'all', label: 'Alle Services', icon: Sparkles },
  { id: 'office', label: 'Büroreinigung', icon: Building },
  { id: 'home', label: 'Haushaltsreinigung', icon: Home },
  { id: 'eco', label: 'Eco-Produkte', icon: Leaf },
];

export default function FilterTabs({ activeFilter, onFilterChange }: FilterTabsProps) {
  return (
    <div className="mb-12">
      <h2 className="text-3xl font-bold text-center text-primary mb-8">
        Unsere Reinigungsservices
      </h2>
      
      <div className="flex flex-wrap justify-center gap-3">
        {filters.map((filter) => {
          const Icon = filter.icon;
          const isActive = activeFilter === filter.id;
          
          return (
            <Button
              key={filter.id}
              variant={isActive ? "default" : "outline"}
              size="lg"
              onClick={() => onFilterChange(filter.id)}
              className={`
                transition-all duration-300 px-6 py-3 rounded-2xl
                ${isActive 
                  ? 'shadow-button scale-105' 
                  : 'border-2 border-primary/20 hover:border-primary hover:bg-primary/10 hover:scale-105'
                }
              `}
            >
              <Icon className="mr-2 h-5 w-5" />
              {filter.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}