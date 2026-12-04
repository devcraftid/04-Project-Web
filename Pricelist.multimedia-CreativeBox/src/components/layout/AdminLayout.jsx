import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useNavigate, Link, useLocation } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import {
  LayoutDashboard,
  LogOut,
  Settings,
  LayoutList,
  Camera,
  Users,
  HelpCircle,
  Inbox,
  Menu,
  X,
  Image,
  Tag,
  Star,
  Info,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  ChevronRight,
  CalendarClock,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const navGroups = [
  {
    label: 'Utama',
    items: [
      { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
      { name: 'Pengaturan Umum', path: '/admin/settings', icon: Settings },
    ],
  },
  {
    label: 'Konten Website',
    items: [
      { name: 'Tentang Kami', path: '/admin/about', icon: Info },
      { name: 'Keunggulan Kami', path: '/admin/advantages', icon: Star },
      { name: 'Layanan Kami', path: '/admin/services', icon: LayoutList },
      { name: 'Paket Harga', path: '/admin/pricelist', icon: Tag },
      { name: 'FAQ (Tanya Jawab)', path: '/admin/faqs', icon: HelpCircle },
    ],
  },
  {
    label: 'Media & Aset',
    items: [
      { name: 'Project Galeri', path: '/admin/projects', icon: Image },
      { name: 'Logo Klien', path: '/admin/clients', icon: Users },
      { name: 'Rental Equipment', path: '/admin/equipments', icon: Camera },
    ],
  },
  {
    label: 'Interaksi',
    items: [
      { name: 'Jadwal & Booking', path: '/admin/scheduling', icon: CalendarClock },
      { name: 'Pesan Masuk', path: '/admin/inbox', icon: Inbox },
    ],
  },
];

export default function AdminLayout() {
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      setUserEmail(session?.user?.email || '');
      if (!session) navigate('/admin/login');
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      setUserEmail(session?.user?.email || '');
      if (!session) navigate('/admin/login');
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const allItems = navGroups.flatMap((g) => g.items);
  const currentItem = allItems.find(
    (item) =>
      location.pathname === item.path ||
      (item.path !== '/admin' && location.pathname.startsWith(item.path))
  );
  const pageTitle = currentItem?.name || 'Dashboard';
  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : 'A';

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans w-full max-w-full overflow-x-hidden">
      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200/80 text-slate-700 transition-all duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-[76px]' : 'lg:w-64'} w-72 max-w-[85vw] shadow-xl lg:shadow-none`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 shrink-0">
          <Link
            to="/admin"
            onClick={() => setIsMobileOpen(false)}
            className={`flex items-center gap-3 min-w-0 ${isCollapsed ? 'lg:justify-center lg:w-full' : ''}`}
          >
            <img
              src="/admin-logo.png"
              alt="Creative Box Logo"
              className="h-10 w-10 rounded-xl bg-[#f5f5f5] object-contain scale-105 shrink-0 border border-slate-200/70"
            />
            {!isCollapsed && (
              <div className="min-w-0">
                <h1 className="font-black text-xs text-slate-900 leading-tight truncate tracking-wide">
                  CREATIVE BOX
                </h1>
                <p className="text-[10px] text-amber-600 font-bold uppercase tracking-wider truncate">
                  Admin Shell
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Tutup Menu"
            className="lg:hidden p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5 custom-scrollbar">
          {navGroups.map((group) => (
            <div key={group.label}>
              {!isCollapsed && (
                <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive =
                    location.pathname === item.path ||
                    (item.path !== '/admin' && location.pathname.startsWith(item.path));
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      title={isCollapsed ? item.name : undefined}
                      onClick={() => setIsMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm transition-all duration-200 group ${
                        isCollapsed ? 'lg:justify-center lg:px-0' : ''
                      } ${
                        isActive
                          ? 'bg-secondary text-white font-bold shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                      }`}
                    >
                      <Icon
                        size={18}
                        className={`shrink-0 transition-colors ${
                          isActive ? 'text-primary' : 'text-slate-400 group-hover:text-slate-700'
                        }`}
                      />
                      {!isCollapsed && <span className="truncate">{item.name}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer: User & Logout */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/60 space-y-2 shrink-0">
          {!isCollapsed && userEmail && (
            <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white border border-slate-200/70">
              <div className="w-8 h-8 rounded-lg bg-secondary text-primary font-extrabold text-xs flex items-center justify-center shrink-0">
                {userInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-slate-800 truncate">{userEmail}</p>
                <p className="text-[10px] text-slate-400 font-medium">Administrator</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? 'Keluar Sistem' : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 w-full hover:bg-rose-50 text-slate-600 hover:text-rose-600 rounded-xl text-xs sm:text-sm font-bold transition-all border border-transparent hover:border-rose-100 cursor-pointer ${
              isCollapsed ? 'lg:justify-center lg:px-0' : ''
            }`}
          >
            <LogOut size={18} className="shrink-0" />
            {!isCollapsed && <span>Keluar Sistem</span>}
          </button>
        </div>
      </aside>

      {/* MAIN SHELL (HEADER + CONTENT) */}
      <div
        className={`flex-1 flex flex-col min-w-0 w-full transition-all duration-300 ${
          isCollapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        }`}
      >
        {/* Sticky App Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Buka Sidebar"
              className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            >
              <Menu size={18} />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-label={isCollapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
              className="hidden lg:inline-flex p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
              <span className="text-slate-400 font-semibold hidden sm:inline">Admin</span>
              <ChevronRight size={14} className="text-slate-300 hidden sm:inline shrink-0" />
              <span className="font-extrabold text-slate-900 truncate">{pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
              title={isDark ? 'Mode Terang' : 'Mode Gelap'}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-amber-600 dark:text-primary transition-colors cursor-pointer"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-secondary text-slate-700 hover:text-white text-xs font-bold transition-colors"
            >
              <span className="hidden sm:inline">Lihat Website</span>
              <span className="sm:hidden">Web</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 w-full max-w-full overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
