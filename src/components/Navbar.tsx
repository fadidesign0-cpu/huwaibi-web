import { Button } from "@/components/ui/button";
import { Phone, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import huwaibLogo from "@/assets/huwaibi-logo-new.png";
export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const navigation = [{
    name: 'Home',
    href: '#home'
  }, {
    name: 'Dienstleistungen',
    href: '#services'
  }, {
    name: 'Über uns',
    href: '#about'
  }, {
    name: 'Kontakt',
    href: '#contact'
  }, {
    name: 'Karriere',
    href: '/careers'
  }];
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        setIsMenuOpen(false);
      }
    }
  };
  return <nav className="bg-background/95 backdrop-blur-sm border-b border-border/40 sticky top-0 z-50 font-inter transition-all duration-300 shadow-soft">{/* يدعم الوضع الليلي */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          {/* Logo */}
          <a href="#" className="flex items-center group" aria-label="الانتقال إلى الصفحة الرئيسية">
            <div className="flex-shrink-0 flex items-center gap-3 md:gap-4">
              <div className="relative">
                <img src={huwaibLogo} alt="HUWAIBI شعار" className={`
                    ${isScrolled 
                      ? 'h-12 sm:h-14 md:h-16 lg:h-20' 
                      : 'h-16 sm:h-18 md:h-20 lg:h-24'
                    }
                    w-auto
                    transition-all duration-300 ease-out
                    will-change-transform
                    group-hover:-translate-y-1 group-hover:scale-110
                    animate-fade-in-scale
                    motion-reduce:animate-none
                    ${!isScrolled && 'motion-safe:animate-logo-float'}
                  `} style={{
                filter: 'drop-shadow(0 4px 20px rgba(180, 210, 70, 0.4))'
              }} />
              </div>
              
            </div>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navigation.map(item => <a key={item.name} href={item.href} onClick={e => handleNavClick(e, item.href)} className="text-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors duration-200">
                  {item.name}
                </a>)}
            </div>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-4 gap-2">
            <ThemeToggle />
            <Button variant="default" size="sm" className="text-sm font-semibold">
              <Phone className="mr-2 h-4 w-4" />
              +49 (0) 176 30766529
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-foreground hover:text-primary inline-flex items-center justify-center p-2 rounded-md">
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-border/40">
              <div className="flex items-center justify-between px-3 py-2 mb-2">
                <span className="text-sm font-medium text-foreground">الوضع الليلي</span>
                <ThemeToggle />
              </div>
              {navigation.map(item => <a key={item.name} href={item.href} className="text-foreground hover:text-primary block px-3 py-2 text-base font-medium transition-colors duration-200" onClick={e => handleNavClick(e, item.href)}>
                  {item.name}
                </a>)}
              <div className="pt-4 pb-2">
                <Button variant="default" size="sm" className="w-full text-sm font-semibold">
                  <Phone className="mr-2 h-4 w-4" />
                  +49 (0) 176 30766529
                </Button>
              </div>
            </div>
          </div>}
      </div>
    </nav>;
}