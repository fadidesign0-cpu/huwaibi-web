import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import transformationImage from "@/assets/transformation-office.jpg";

const transformations = [
  {
    id: 1,
    title: 'Büro-Transformation',
    description: 'Komplette Renovierung eines 200m² Büros in Frankfurt',
    image: transformationImage,
    beforeAfter: 'Vorher chaotisch - Nachher makellos'
  },
  {
    id: 2,
    title: 'Praxis-Reinigung',
    description: 'Hygienische Tiefenreinigung einer Zahnarztpraxis',
    image: transformationImage,
    beforeAfter: 'Keimfrei und strahlend sauber'
  },
  {
    id: 3,
    title: 'Restaurant-Service', 
    description: 'Küchen- und Gastraumreinigung nach Hygienestandards',
    image: transformationImage,
    beforeAfter: 'HACCP-konform gereinigt'
  }
];

export default function FeaturedCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % transformations.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % transformations.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + transformations.length) % transformations.length);
  };

  return (
    <div className="relative">
      <h2 className="text-3xl font-bold text-center text-primary mb-8">
        Unsere Erfolgsgeschichten
      </h2>
      
      <div className="relative max-w-4xl mx-auto">
        {/* Main carousel */}
        <div className="relative overflow-hidden rounded-2xl shadow-xl">
          <div 
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {transformations.map((transformation) => (
              <div key={transformation.id} className="w-full flex-shrink-0 relative">
                <div className="aspect-video relative">
                  <img
                    src={transformation.image}
                    alt={transformation.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                </div>
                
                {/* Content overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <div className="mb-2">
                    <span className="bg-accent px-3 py-1 rounded-full text-sm font-medium">
                      {transformation.beforeAfter}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{transformation.title}</h3>
                  <p className="text-gray-200 max-w-2xl">{transformation.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation buttons */}
        <Button
          variant="outline"
          size="icon"
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm border-white hover:bg-white"
          onClick={prevSlide}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm border-white hover:bg-white"
          onClick={nextSlide}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>

        {/* Dots indicator */}
        <div className="flex justify-center mt-6 space-x-2">
          {transformations.map((_, index) => (
            <button
              key={index}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide 
                  ? 'bg-primary scale-125' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}