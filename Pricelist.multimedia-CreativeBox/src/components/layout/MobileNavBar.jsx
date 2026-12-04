import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home,
  Clapperboard,
  Tag,
  FolderKanban,
  Menu,
  X,
  Info,
  Mail,
  Phone,
  ArrowUpRight,
  Sun,
  Moon,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useTheme } from '../../context/ThemeContext';

const primaryTabs = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Services', path: '/services', icon: Clapperboard },
  { name: 'Price List', path: '/price-list', icon: Tag },
  { name: 'Projects', path: '/projects', icon: FolderKanban },
];

const sheetLinks = [
  { name: 'Home', desc: 'Beranda & layanan utama', path: '/', icon: Home },
  { name: 'Services', desc: 'Live cam, streaming & dokumentasi', path: '/services', icon: Clapperboard },
  { name: 'Price List', desc: 'Daftar harga & paket sewa alat', path: '/price-list', icon: Tag },
  { name: 'Project Update !', desc: 'Portofolio foto & video terbaru', path: '/projects', icon: FolderKanban },
  { name: 'About Us', desc: 'Profil & nilai Creative Box', path: '/about', icon: Info },
  { name: 'Contact Us', desc: 'Lokasi studio & formulir pesan', path: '/contact', icon: Mail },
];

const MobileNavBar = () => {
  const { isDark, toggleTheme } = useTheme();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [settings, setSettings] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await supabase.from('site_settings').select('wa_number, logo_url').limit(1);
        if (data && data.length > 0) setSettings(data[0]);
      } catch (err) {
        console.error('Error fetching mobile nav settings:', err);
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    document.body.style.overflow = isSheetOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSheetOpen]);

  const cleanWa = settings?.wa_number ? settings.wa_number.replace(/\D/g, '') : '';
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent('Halo Creative Box, saya ingin menanyakan informasi layanan multimedia & event.')}`
    : null;

  const handleNavClick = () => {
    setIsSheetOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  return (
    <div className="lg:hidden">
      {/* NAVIGATION SHEET (SLIDE UP) */}
      <AnimatePresence>
        {isSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsSheetOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-secondary text-white border-t border-white/15 shadow-2xl max-h-[85vh] flex flex-col"
            >
              {/* Sheet Drag Handle & Header */}
              <div className="px-5 pt-3 pb-4 border-b border-white/10">
                <div className="w-10 h-1 rounded-full bg-white/25 mx-auto mb-4" />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={settings?.logo_url || '/admin-logo.png'}
                      alt="Creative Box Logo"
                      className="w-11 h-11 rounded-xl bg-[#f5f5f5] object-contain scale-105 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-black text-sm text-white tracking-wide truncate">
                        CREATIVE BOX
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-primary truncate">
                        Menu Navigasi
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleTheme}
                      aria-label={isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-primary transition-colors cursor-pointer"
                    >
                      {isDark ? <Sun size={17} /> : <Moon size={17} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsSheetOpen(false)}
                      aria-label="Tutup Menu"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Sheet Links */}
              <div className="p-4 overflow-y-auto space-y-2 flex-1">
                {sheetLinks.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={handleNavClick}
                      className={`flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all ${
                        isActive
                          ? 'bg-primary text-slate-950 border-primary shadow-md'
                          : 'bg-white/5 text-white border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-slate-950/15 text-slate-950' : 'bg-white/10 text-primary'
                        }`}
                      >
                        <Icon size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-extrabold text-sm leading-tight truncate">{item.name}</p>
                        <p
                          className={`text-xs truncate mt-0.5 ${
                            isActive ? 'text-slate-900/80 font-medium' : 'text-slate-400'
                          }`}
                        >
                          {item.desc}
                        </p>
                      </div>
                      <ArrowUpRight
                        size={16}
                        className={isActive ? 'text-slate-950' : 'text-slate-400'}
                      />
                    </Link>
                  );
                })}
              </div>

              {/* Sheet Footer CTA */}
              {waHref && (
                <div className="p-4 border-t border-white/10 bg-secondary/95">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-amber-500 text-slate-950 font-extrabold py-3.5 px-4 rounded-2xl text-sm shadow-lg shadow-primary/20"
                  >
                    <Phone size={16} />
                    <span>Konsultasi WhatsApp ({settings.wa_number})</span>
                  </a>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FIXED MOBILE BOTTOM BAR */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-secondary/92 backdrop-blur-xl border-t border-white/15 px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-2xl"
      >
        <div className="grid grid-cols-5 items-center gap-1 max-w-md mx-auto">
          {primaryTabs.map((tab) => {
            const isActive = location.pathname === tab.path;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.path}
                to={tab.path}
                onClick={handleNavClick}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors ${
                  isActive ? 'text-primary' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
                <span className="text-[10px] font-bold mt-1 truncate max-w-full">{tab.name}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setIsSheetOpen(true)}
            aria-label="Buka Sheet Navigasi"
            className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
              isSheetOpen ? 'text-primary' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Menu size={18} />
            <span className="text-[10px] font-bold mt-1">Menu</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default MobileNavBar;
