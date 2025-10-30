import { useEffect, useState } from 'react';
import ServiceCard from './ServiceCard';
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import carpetImage from "@/assets/service-carpet.jpg";
import ecoImage from "@/assets/service-eco.jpg";
import windowImage from "@/assets/service-windows.jpg";

interface ServiceGridProps {
  filter: string;
}

interface Service {
  id: string;
  title: string;
  short_description: string;
  description: string;
  image_url: string | null;
  category: string;
  price: string | null;
  duration: string | null;
  features: string[] | null;
}

// Default images based on category
const getDefaultImage = (category: string) => {
  if (category.toLowerCase().includes('eco')) return ecoImage;
  if (category.toLowerCase().includes('fenster') || category.toLowerCase().includes('window')) return windowImage;
  return carpetImage;
};

// Map category to filter
const getCategoryFilter = (category: string): string => {
  const cat = category.toLowerCase();
  if (cat.includes('büro') || cat.includes('office') || cat.includes('sonder')) return 'office';
  if (cat.includes('eco') || cat.includes('natur')) return 'eco';
  if (cat.includes('haushalt') || cat.includes('wohnung') || cat.includes('home')) return 'home';
  return 'office';
};

export default function ServiceGrid({ filter }: ServiceGridProps) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredServices = filter === 'all' 
    ? services 
    : services.filter(service => getCategoryFilter(service.category) === filter);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (filteredServices.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">
          لا توجد خدمات متاحة حالياً في هذه الفئة
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {filteredServices.map((service) => (
        <ServiceCard 
          key={service.id} 
          service={{
            ...service,
            image: service.image_url || getDefaultImage(service.category),
            description: service.short_description,
            features: service.features || []
          }} 
        />
      ))}
    </div>
  );
}