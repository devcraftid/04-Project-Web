import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Boxes,
  Tags,
  QrCode,
  ClipboardList,
  ChefHat,
  ShoppingBag,
  CreditCard,
  Wallet,
  BarChart3,
  ShieldCheck,
  UserCog,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';
import OrderNotificationBell from '../components/orders/OrderNotificationBell';

const ADMIN_LINK_GROUPS = [
  {
    title: 'Utama',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Operasional & Kasir',
    items: [
      { to: '/admin/pesanan', label: 'Kelola Pesanan', icon: ClipboardList },
      { to: '/admin/dapur', label: 'Tiket Dapur', icon: ChefHat },
      { to: '/admin/pos', label: 'Kasir POS (Offline)', icon: ShoppingBag },
      { to: '/admin/kasir', label: 'Kasir & Transaksi', icon: CreditCard },
      { to: '/admin/laci-kas', label: 'Laci Kas', icon: Wallet },
    ],
  },
  {
    title: 'Katalog & Meja',
    items: [
      { to: '/admin/menu', label: 'Kelola Menu', icon: UtensilsCrossed },
      { to: '/admin/stok', label: 'Stok Menu', icon: Boxes },
      { to: '/admin/kategori', label: 'Kelola Kategori', icon: Tags },
      { to: '/admin/meja', label: 'Meja & QR Code', icon: QrCode },
    ],
  },
  {
    title: 'Laporan & Sistem',
    items: [
      { to: '/admin/laporan', label: 'Laporan Penjualan', icon: BarChart3 },
      { to: '/admin/audit', label: 'Log Audit', icon: ShieldCheck },
      { to: '/admin/profil', label: 'Profil & Akun', icon: UserCog },
    ],
  },
];

const SEEN_STORAGE_KEY = 'waroeng_rcm_admin_seen_v1';
const TRACKED_ROUTES = ['/admin/pesanan', '/admin/dapur', '/admin/kasir'];

function getStoredSeenMap() {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Abaikan
  }
  const now = new Date().toISOString();
  return {
    '/admin/pesanan': now,
    '/admin/dapur': now,
    '/admin/kasir': now,
  };
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unseenCounts, setUnseenCounts] = useState({
    '/admin/pesanan': 0,
    '/admin/dapur': 0,
    '/admin/kasir': 0,
  });
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const refreshUnseenCounts = useCallback(async () => {
    const seenMap = getStoredSeenMap();
    const minTimestamp = Object.values(seenMap).sort()[0] || new Date().toISOString();

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('id, created_at, order_status, payment_status')
        .gt('created_at', minTimestamp)
        .neq('order_status', 'cancelled');

      if (error || !data) return;

      const nextCounts = {
        '/admin/pesanan': 0,
        '/admin/dapur': 0,
        '/admin/kasir': 0,
      };

      data.forEach((order) => {
        if (
          order.created_at > (seenMap['/admin/pesanan'] || '') &&
          location.pathname !== '/admin/pesanan'
        ) {
          nextCounts['/admin/pesanan'] += 1;
        }
        if (
          order.created_at > (seenMap['/admin/dapur'] || '') &&
          location.pathname !== '/admin/dapur'
        ) {
          nextCounts['/admin/dapur'] += 1;
        }
        if (
          order.payment_status === 'unpaid' &&
          order.created_at > (seenMap['/admin/kasir'] || '') &&
          location.pathname !== '/admin/kasir'
        ) {
          nextCounts['/admin/kasir'] += 1;
        }
      });

      setUnseenCounts(nextCounts);
    } catch {
      // Abaikan error sementara
    }
  }, [location.pathname]);

  // Saat halaman dikunjungi, tandai sudah dilihat agar angka notif hilang
  useEffect(() => {
    if (TRACKED_ROUTES.includes(location.pathname)) {
      const seenMap = getStoredSeenMap();
      seenMap[location.pathname] = new Date().toISOString();
      try {
        localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(seenMap));
      } catch {
        // Abaikan
      }
      setUnseenCounts((prev) => ({ ...prev, [location.pathname]: 0 }));
    }
    refreshUnseenCounts();
  }, [location.pathname, refreshUnseenCounts]);

  useSupabaseRealtime(['orders'], refreshUnseenCounts);

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors ${
      isActive
        ? 'bg-orange-600 text-white shadow-sm'
        : 'text-stone-700 hover:bg-orange-50 hover:text-orange-800'
    }`;

  return (
    <div className="min-h-screen flex bg-stone-50">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar terkunci (fixed) di desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-stone-200 flex flex-col shrink-0 transition-transform duration-200 lg:translate-x-0 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-stone-200">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/logo.png"
              alt="Logo Waroeng RCM Kang Abuy"
              className="w-9 h-9 object-contain rounded-lg"
            />
            <div>
              <p className="font-bold text-sm text-stone-900">Waroeng RCM</p>
              <p className="text-[11px] font-semibold text-orange-700">Panel Admin / Kasir</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-3 overflow-y-auto">
          {ADMIN_LINK_GROUPS.map((group) => (
            <div key={group.title} className="space-y-0.5">
              <p className="px-3 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                {group.title}
              </p>
              {group.items.map(({ to, label, icon: Icon, end }) => {
                const badgeCount = unseenCounts[to] || 0;
                return (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={linkClass}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1 truncate">{label}</span>
                    {badgeCount > 0 && (
                      <span
                        key={badgeCount}
                        className="animate-badge-bump min-w-5 h-5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold inline-flex items-center justify-center shrink-0"
                      >
                        {badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-stone-200">
          <div className="px-3 py-2 mb-2 rounded-xl bg-orange-50/80">
            <p className="text-xs text-stone-500">Masuk sebagai</p>
            <p className="text-sm font-bold text-stone-900 truncate">
              {profile?.full_name || 'Admin'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main content menggunakan scroll native browser agar mulus tanpa lag */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64 print:pl-0">
        <header className="sticky top-0 z-30 h-16 shrink-0 bg-white border-b border-stone-200 px-4 sm:px-6 flex items-center justify-between no-print">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl text-stone-700 hover:bg-stone-100"
            aria-label="Buka Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block text-xs sm:text-sm text-stone-500 font-medium">
            Sistem Kasir &amp; Pemesanan Waroeng RCM Kang Abuy
          </div>
          <OrderNotificationBell />
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-x-clip">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
