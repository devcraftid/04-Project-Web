import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { MapPin, Phone, Mail, LogIn, ArrowUp, ArrowUpRight, MessageCircle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Footer = () => {
  const [settings, setSettings] = useState(null);
  const location = useLocation();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await supabase.from('site_settings').select('*').limit(1);
      if (data && data.length > 0) setSettings(data[0]);
    } catch (e) {
      console.error('Error fetching settings for footer:', e);
    }
  };

  const handleNavClick = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  };

  const scrollToTopSmooth = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleInstagramClick = (e) => {
    if (typeof navigator === 'undefined') return;
    const ua = navigator.userAgent || '';
    if (/Android/i.test(ua)) {
      e.preventDefault();
      window.location.href = 'intent://instagram.com/_u/creativebox.idn/#Intent;package=com.instagram.android;scheme=https;end';
      setTimeout(() => {
        window.location.href = 'https://www.instagram.com/creativebox.idn/';
      }, 1500);
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      e.preventDefault();
      window.location.href = 'instagram://user?username=creativebox.idn';
      setTimeout(() => {
        window.location.href = 'https://www.instagram.com/creativebox.idn/';
      }, 1500);
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Price List', path: '/price-list' },
    { name: 'Project Update', path: '/projects' },
    { name: 'About', path: '/about' },
    { name: 'Contact Us', path: '/contact' },
  ];

  const serviceLinks = [
    { name: 'Live Cam Multi-Camera', path: '/price-list?tab=Live+Cam' },
    { name: 'Event Live Streaming', path: '/services' },
    { name: 'Dokumentasi & Video', path: '/services' },
    { name: 'Rental Alat Multimedia', path: '/services' },
  ];

  const resourceLinks = [
    { name: 'Katalog Harga', path: '/price-list' },
    { name: 'Portofolio Proyek', path: '/projects' },
    { name: 'Tentang Kami', path: '/about' },
    { name: 'Admin Portal', path: '/admin/login' },
  ];

  const waNumber = settings?.wa_number || '6287772486006';
  const cleanWaNumber = waNumber.replace(/[^0-9]/g, '');
  const waUrl = `https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(
    'Halo Admin Creative Box, saya ingin berkonsultasi mengenai layanan multimedia/live event.'
  )}`;

  return (
    <footer className="bg-secondary text-white relative overflow-hidden z-20 border-t border-white/10 selection:bg-primary/20 selection:text-primary w-full max-w-full">
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-10 sm:pb-12 relative z-10">
        {/* AIRY FIVE-COLUMN SITEMAP GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-8 gap-y-12 pb-14 sm:pb-16">
          {/* Column 1: Brand & Social */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1 space-y-5">
            <Link to="/" onClick={handleNavClick} className="inline-flex items-center gap-3 group">
              <img
                src={settings?.logo_url || '/admin-logo.png'}
                alt="Creative Box Logo"
                className="h-16 w-16 rounded-xl bg-[#f5f5f5] object-contain scale-105 transition-transform group-hover:scale-110 shadow-sm"
              />
              <div className="border-l border-white/15 pl-3">
                <span className="block font-black text-xs tracking-wider text-white">MULTIMEDIA</span>
                <span className="block text-[10px] tracking-widest text-primary font-bold uppercase">Creative Box</span>
              </div>
            </Link>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-xs">
              Solusi multimedia visual, multi-camera live broadcast, dan dokumentasi event profesional.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              {settings?.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook Creative Box"
                  className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:border-primary/40 hover:bg-primary/15 transition-all"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
              )}
              <a
                href="https://www.instagram.com/creativebox.idn/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram Creative Box"
                onClick={handleInstagramClick}
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:border-pink-400/50 hover:bg-pink-500/15 transition-all cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp Creative Box"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:border-emerald-400/50 hover:bg-emerald-500/15 transition-all"
              >
                <MessageCircle size={16} />
              </a>
            </div>
          </div>

          {/* Column 2: Navigasi */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-5">Navigasi</h4>
            <ul className="space-y-3">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      onClick={handleNavClick}
                      className={`text-sm transition-colors ${
                        isActive ? 'text-primary font-semibold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Layanan */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-5">Layanan</h4>
            <ul className="space-y-3">
              {serviceLinks.map((service) => (
                <li key={service.name}>
                  <Link
                    to={service.path}
                    onClick={handleNavClick}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Informasi */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-5">Informasi</h4>
            <ul className="space-y-3">
              {resourceLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    onClick={handleNavClick}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-primary hover:text-amber-300 font-semibold transition-colors"
                >
                  <span>Konsultasi WhatsApp</span>
                  <ArrowUpRight size={14} />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Hubungi Kami */}
          <div className="col-span-2 sm:col-span-1">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-5">Hubungi Kami</h4>
            <ul className="space-y-3.5 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="text-primary shrink-0 mt-1" />
                <span className="leading-relaxed text-xs sm:text-sm">
                  {settings?.address || 'Alamat studio belum diatur'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="text-primary shrink-0" />
                <a href={waUrl} target="_blank" rel="noreferrer" className="hover:text-white transition-colors text-xs sm:text-sm">
                  {settings?.wa_number || '-'}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-primary shrink-0" />
                <a
                  href={`mailto:${settings?.email || ''}`}
                  className="hover:text-white transition-colors break-all text-xs sm:text-sm"
                >
                  {settings?.email || '-'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-slate-400 text-xs text-center sm:text-left">
            © {new Date().getFullYear()} <span className="text-white font-semibold">Multimedia Creative Box</span>. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={scrollToTopSmooth}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer group"
            >
              <ArrowUp size={13} className="text-primary group-hover:-translate-y-0.5 transition-transform" />
              <span>Kembali ke Atas</span>
            </button>
            <Link
              to="/admin/login"
              onClick={handleNavClick}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white px-3.5 py-2 rounded-full bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/40 transition-all group"
            >
              <LogIn size={13} className="group-hover:text-primary transition-colors" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
