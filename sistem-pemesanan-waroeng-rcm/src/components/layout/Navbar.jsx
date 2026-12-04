import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingCart, Menu, X, UtensilsCrossed, MapPin, LogIn } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, tableSession } = useCart();

  const navLinkClass = ({ isActive }) =>
    `relative px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
      isActive
        ? 'text-[#F05A28]'
        : 'text-gray-600 hover:text-[#F05A28]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm no-print">
      {tableSession && (
        <div className="bg-[#F05A28] text-white text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2 animate-fade-up">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>
            Mode Dine-in Aktif: <strong>Meja {tableSession.table_number}</strong>
          </span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="group flex items-center gap-3 shrink-0">
          <img
            src="/images/logo.png"
            alt="Logo Waroeng RCM Kang Abuy"
            className="w-14 h-14 sm:w-16 sm:h-16 object-contain rounded-xl transition-transform duration-200 group-hover:scale-105"
          />
          <div className="leading-tight">
            <span className="block font-extrabold text-sm sm:text-base text-[#111827] tracking-tight">
              WAROENG RCM
            </span>
            <span className="block text-[11px] font-bold text-[#F05A28]">
              Kang Abuy
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/" end className={navLinkClass}>
            Beranda
          </NavLink>
          <NavLink to="/menu" className={navLinkClass}>
            Menu
          </NavLink>
          <NavLink to="/status-pesanan" className={navLinkClass}>
            Cek Pesanan
          </NavLink>
          <NavLink to="/tentang-kami" className={navLinkClass}>
            Kontak
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/keranjang"
            className="group relative p-2.5 rounded-full text-gray-700 hover:bg-gray-100 active:scale-90 transition-all duration-150"
            aria-label="Keranjang Belanja"
            title="Keranjang Belanja"
          >
            <ShoppingCart className="w-5 h-5 transition-transform duration-200 group-hover:-rotate-6" />
            {totalItems > 0 && (
              <span
                key={totalItems}
                className="animate-badge-bump absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-5 h-5 px-1 text-[11px] font-bold bg-[#F05A28] text-white rounded-full shadow-xs"
              >
                {totalItems}
              </span>
            )}
          </Link>

          <Link
            to="/admin/login"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#F05A28] text-[#F05A28] hover:bg-[#F05A28] hover:text-white active:scale-95 text-xs font-bold transition-all duration-200"
          >
            <LogIn className="w-3.5 h-3.5" />
            Masuk
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl text-gray-700 hover:bg-gray-100 active:scale-95 transition-all"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1 animate-fade-up">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-orange-50 text-[#F05A28]' : 'text-gray-700'
              }`
            }
            onClick={() => setMobileOpen(false)}
          >
            Beranda
          </NavLink>
          <NavLink
            to="/menu"
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-orange-50 text-[#F05A28]' : 'text-gray-700'
              }`
            }
            onClick={() => setMobileOpen(false)}
          >
            Menu
          </NavLink>
          <NavLink
            to="/status-pesanan"
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-orange-50 text-[#F05A28]' : 'text-gray-700'
              }`
            }
            onClick={() => setMobileOpen(false)}
          >
            Cek Pesanan
          </NavLink>
          <NavLink
            to="/tentang-kami"
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-orange-50 text-[#F05A28]' : 'text-gray-700'
              }`
            }
            onClick={() => setMobileOpen(false)}
          >
            Kontak
          </NavLink>
          <Link
            to="/admin/login"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-bold text-[#F05A28]"
          >
            Masuk Admin / Kasir
          </Link>
        </div>
      )}
    </header>
  );
}
