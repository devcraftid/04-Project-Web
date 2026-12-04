import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const Navbar = () => {
  const { isDark, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [settings, setSettings] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 32);

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      setScrollProgress(progress);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await supabase.from('site_settings').select('*').limit(1);
      if (data && data.length > 0) setSettings(data[0]);
    } catch (err) {
      console.error('Error fetching navbar settings:', err);
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Price List', path: '/price-list' },
    { name: 'Project Update !', path: '/projects' },
    { name: 'About', path: '/about' },
    { name: 'Contact Us', path: '/contact' },
  ];

  const cleanWa = settings?.wa_number ? settings.wa_number.replace(/\D/g, '') : '';
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent('Halo Creative Box, saya ingin menanyakan informasi layanan multimedia & event.')}`
    : '/contact';

  const handleNavClick = () => {
    setIsOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        isScrolled ? 'px-3 sm:px-6 pt-3' : 'px-0 pt-0'
      }`}
    >
      <div
        className={`relative mx-auto transition-all duration-500 backdrop-blur-xl overflow-hidden ${
          isScrolled
            ? 'max-w-5xl rounded-full bg-secondary/95 border border-white/15 shadow-2xl shadow-black/35 px-4 sm:px-6 py-2'
            : 'max-w-full rounded-none bg-secondary/85 border-b border-white/10 px-4 sm:px-8 py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Left: Brand & Animated Dice Logo */}
          <Link to="/" onClick={handleNavClick} className="flex items-center gap-3 min-w-0 shrink-0 group">
            <div className={`relative transition-all duration-300 shrink-0 rounded-xl bg-[#f5f5f5] overflow-hidden shadow-sm ${isScrolled ? 'h-11 w-11 sm:h-12 sm:w-12' : 'h-13 w-13 sm:h-15 sm:w-15'}`}>
              <img
                src={settings?.logo_url || '/admin-logo.png'}
                alt="Logo Creative Box"
                className="absolute inset-0 w-full h-full object-contain scale-110"
                style={{ clipPath: 'polygon(0 70%, 100% 70%, 100% 100%, 0 100%)' }}
              />
              <div
                className="absolute inset-0"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 70%, 0 70%)' }}
              >
                <motion.img
                  src={settings?.logo_url || '/admin-logo.png'}
                  alt="Logo Creative Box"
                  className="w-full h-full object-contain scale-110"
                  animate={{
                    y: [0, -5, 0, 0, 0],
                    rotateY: [0, 0, 0, 360, 360],
                    scale: [1, 1.08, 1, 1, 1],
                  }}
                  transition={{
                    duration: 4,
                    times: [0, 0.2, 0.4, 0.8, 1],
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              </div>
            </div>

            <div className="border-l border-white/15 pl-2.5 min-w-0">
              <span className="block font-extrabold text-[11px] sm:text-xs text-white tracking-wide leading-tight truncate">
                MULTIMEDIA CREATIVE BOX
              </span>
              <span className="block text-[9px] text-primary uppercase tracking-widest font-bold leading-tight truncate">
                Production Services
              </span>
            </div>
          </Link>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={handleNavClick}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive ? 'text-slate-950' : 'text-slate-200 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbar-condense-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-primary rounded-full shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Scroll-Spy Indicator + Theme Toggle + CTA + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Scroll-Spy Percentage Pill when condensed */}
            {isScrolled && (
              <div
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300 tabular-nums"
                title="Scroll progress"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span>{Math.round(scrollProgress)}%</span>
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
              title={isDark ? 'Mode Terang' : 'Mode Gelap'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-primary transition-colors cursor-pointer"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {cleanWa ? (
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="hidden lg:inline-flex items-center gap-2 bg-gradient-to-r from-primary to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-full shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5"
              >
                <Phone size={13} />
                <span>{settings.wa_number}</span>
              </a>
            ) : (
              <Link
                to="/contact"
                onClick={handleNavClick}
                className="hidden lg:inline-flex items-center gap-2 bg-primary hover:bg-amber-400 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-full shadow-lg shadow-primary/20 transition-all"
              >
                <Phone size={13} />
                <span>Hubungi Kami</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Buka Menu Navigasi"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-white bg-white/5 hover:bg-white/15 border border-white/10 transition-colors cursor-pointer"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Scroll-Spy Progress Bar along bottom edge */}
        <div className="absolute bottom-0 inset-x-0 h-[2px] bg-white/5 pointer-events-none">
          <div
            className="h-full bg-gradient-to-r from-primary via-amber-400 to-primary transition-[width] duration-150 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </div>

      {/* MOBILE DROPDOWN */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className={`lg:hidden mx-auto mt-2.5 rounded-3xl bg-secondary/95 backdrop-blur-2xl border border-white/15 shadow-2xl overflow-hidden ${
              isScrolled ? 'max-w-5xl' : 'mx-3 sm:mx-6'
            }`}
          >
            <div className="p-4 space-y-1.5">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={handleNavClick}
                    className={`block px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
                      isActive
                        ? 'bg-primary text-slate-950 shadow-sm'
                        : 'text-slate-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}

              <div className="pt-3 mt-3 border-t border-white/10">
                {cleanWa ? (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-amber-500 text-slate-950 font-extrabold py-3 px-4 rounded-2xl text-sm shadow-lg shadow-primary/20"
                  >
                    <Phone size={15} />
                    <span>WhatsApp: {settings.wa_number}</span>
                  </a>
                ) : (
                  <Link
                    to="/contact"
                    onClick={handleNavClick}
                    className="w-full flex items-center justify-center gap-2 bg-primary text-slate-950 font-extrabold py-3 px-4 rounded-2xl text-sm"
                  >
                    <Phone size={15} />
                    <span>Hubungi Kami</span>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
