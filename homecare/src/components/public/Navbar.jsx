import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, MessageCircle } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { BrandLogo } from '../common/BrandLogo';

const NAV_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/layanan', label: 'Layanan & Tarif' },
  { to: '/tentang', label: 'Tentang Saya' },
  { to: '/galeri', label: 'Galeri' },
  { to: '/testimoni', label: 'Testimoni' },
  { to: '/kontak', label: 'Kontak' },
];

export function Navbar() {
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#F3ECE1] text-[#1F1D1A] text-xs sm:text-sm py-2 px-4 text-center border-b border-[#E6DDD0]">
        Melayani <span className="font-semibold">{settings.service_area}</span> • Buka{' '}
        <span className="font-semibold text-[#8C653E]">
          {settings.opening_hours?.open || '09:00'} – {settings.opening_hours?.close || '21:00'} WIB
        </span>
      </div>

      {/* Sticky Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b border-[#E6DDD0] ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm'
            : 'bg-[#FAF7F2]/95 backdrop-blur-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-20 flex items-center justify-between gap-4">
            {/* Logo & Brand */}
            <Link to="/" className="flex items-center gap-3 group">
              {settings.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={settings.business_name}
                  className="w-10 h-10 rounded-full object-cover border border-[#A67C52]/50"
                />
              ) : (
                <BrandLogo className="w-10 h-10 group-hover:scale-105 transition-transform duration-300" />
              )}
              <div>
                <span className="font-serif text-xl font-bold tracking-tight text-[#1F1D1A] block leading-none">
                  {settings.business_name}
                </span>
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#8C653E] mt-1 block font-medium">
                  Pijat Profesional Bersertifikat
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-7">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors duration-200 relative py-1 ${
                      isActive
                        ? 'text-[#8C653E] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#A67C52] after:rounded-full'
                        : 'text-[#1F1D1A]/85 hover:text-[#8C653E]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden lg:flex items-center">
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1F7A4C] hover:bg-[#18633D] text-white text-sm font-semibold shadow-sm transition-all duration-200"
              >
                <MessageCircle className="w-4 h-4" />
                Pesan via WhatsApp
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl text-[#1F1D1A] hover:bg-[#F3ECE1] transition-colors"
              aria-label="Buka Menu"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {open && (
          <div className="lg:hidden bg-white border-t border-[#E6DDD0] px-4 py-5 space-y-2 shadow-lg">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F3ECE1] text-[#8C653E] font-semibold'
                      : 'text-[#1F1D1A] hover:bg-[#FAF7F2]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 border-t border-[#E6DDD0]">
              <Link
                to="/booking"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1F7A4C] hover:bg-[#18633D] text-white text-base font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Pesan via WhatsApp
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
