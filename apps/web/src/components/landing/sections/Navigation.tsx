import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AdaptiveLogo from '@/components/landing/AdaptiveLogo';
import { APP_LOGIN_URL, APP_SIGNUP_URL } from '@/lib/app-urls';

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Product', href: '/product' },
    { label: 'Use Cases', href: '/use-cases' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Resources', href: '/resources' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-300 ${
          isScrolled
            ? 'bg-iw-bg/90 backdrop-blur-md border-b border-white/5'
            : 'bg-transparent'
        }`}
      >
        <div className="w-full px-6 lg:px-12">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link
              to="/"
              className="inline-flex items-center"
              aria-label="IntegrateWise home"
            >
              <AdaptiveLogo className="h-8 w-auto" />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className="text-sm text-iw-text-secondary hover:text-iw-text transition-colors duration-200"
                >
                  {link.label}
                </Link>
              ))}
              
              <div className="flex items-center gap-3 ml-4 pl-4 border-l border-white/10">
                <a href={APP_LOGIN_URL}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-iw-text-secondary hover:text-iw-text hover:bg-white/5"
                  >
                    Sign in
                  </Button>
                </a>
                <a href={APP_SIGNUP_URL}>
                  <Button
                    size="sm"
                    className="bg-iw-accent text-iw-bg hover:bg-iw-accent/90"
                  >
                    Get started
                  </Button>
                </a>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 text-iw-text"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        className={`fixed inset-0 z-[999] bg-iw-bg/98 backdrop-blur-lg transition-all duration-300 lg:hidden ${
          isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
      >
        <div className="flex flex-col items-center justify-center h-full gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-2xl font-display text-iw-text hover:text-iw-accent transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <div className="flex flex-col gap-4 mt-4">
            <a href={APP_LOGIN_URL} onClick={() => setIsMobileMenuOpen(false)}>
              <Button
                variant="outline"
                size="lg"
                className="border-white/20 text-iw-text hover:bg-white/5 px-8 w-full"
              >
                Sign in
              </Button>
            </a>
            <a href={APP_SIGNUP_URL} onClick={() => setIsMobileMenuOpen(false)}>
              <Button
                size="lg"
                className="bg-iw-accent text-iw-bg hover:bg-iw-accent/90 px-8 w-full"
              >
                Get started
              </Button>
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navigation;
