import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  MapPin,
  UtensilsCrossed,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import { getCategories, getPublicProducts } from '../../services/menuService';
import { getPublicTableStatus } from '../../services/tableService';
import { useCart } from '../../contexts/CartContext';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';
import ProductCard from '../../components/menu/ProductCard';
import { STORE_INFO } from '../../utils/formatters';

const HERO_SLIDES = [
  {
    image: '/images/banners/banner-3.jpg',
    title: 'Cita Rasa Nusantara Autentik',
    subtitle: 'Masakan hangat racikan bumbu khas Kang Abuy di Cisauk',
  },
  {
    image: '/images/banners/banner-2.jpg',
    title: 'Pesan Praktis via QR Code Meja',
    subtitle: 'Scan QR di meja Anda untuk Dine-in tanpa perlu antre',
  },
  {
    image: '/images/banners/banner-1.jpg',
    title: 'Suasana Nyaman & Takeaway Cepat',
    subtitle: 'Nikmati hidangan di saung atau pesan langsung lewat website',
  },
];

export default function HomePage() {
  const { tableSession } = useCart();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [tableStatuses, setTableStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const [cats, prods, tbls] = await Promise.all([
        getCategories(),
        getPublicProducts(),
        getPublicTableStatus().catch(() => []),
      ]);
      setCategories(cats);
      setProducts(prods);
      setTableStatuses(tbls);
    } catch (err) {
      console.error('Gagal memuat data beranda:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useSupabaseRealtime(['categories', 'products', 'tables'], loadData);

  // Auto-slide carousel banner
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const recommended = products.filter((p) => p.is_recommended);
  const favoriteProducts = (recommended.length > 0 ? recommended : products).slice(0, 6);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-10 space-y-8">
      {/* Hero Banner + Overlapping Restaurant Info Card */}
      <section className="relative">
        <div className="relative h-64 sm:h-80 md:h-[380px] rounded-3xl overflow-hidden bg-gray-900 text-white flex flex-col items-center justify-center text-center px-6 pb-16 shadow-sm">
          {HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.image}
              src={slide.image}
              alt={slide.title}
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                slideIdx === idx ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/45 to-black/30" />

          <div className="relative z-10 flex flex-col items-center">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-300 mb-2">
              Cisauk • Tangerang
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight max-w-2xl drop-shadow-sm">
              {HERO_SLIDES[slideIdx].title}
            </h2>
            <p className="text-xs sm:text-sm text-white/90 mt-2 max-w-lg drop-shadow-xs">
              {HERO_SLIDES[slideIdx].subtitle}
            </p>

            {/* Indikator Carousel */}
            <div className="flex items-center gap-1.5 mt-5">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    slideIdx === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Kartu Info Restoran Overlapping */}
        <div className="relative -mt-16 mx-auto max-w-xl bg-white rounded-2xl border border-gray-100 shadow-md p-5 sm:p-6 text-center space-y-2 animate-fade-up">
          <img
            src="/images/logo.png"
            alt="Logo Waroeng RCM Kang Abuy"
            className="w-24 h-24 sm:w-28 sm:h-28 object-contain mx-auto -mt-16 sm:-mt-20 bg-white rounded-full p-1.5 shadow-md border border-gray-100"
          />
          <h1 className="text-lg sm:text-xl font-extrabold text-[#111827]">
            {STORE_INFO.name}
          </h1>
          <div className="flex items-center justify-center gap-2 text-xs text-gray-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <Clock className="w-3.5 h-3.5 text-[#F05A28]" />
            <span>{STORE_INFO.hours}</span>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-xs text-gray-500">
            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{STORE_INFO.address}</span>
          </p>
        </div>
      </section>

      {/* Bar Layanan (Takeaway / Dine In) */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#F05A28] flex items-center justify-center shrink-0">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Layanan Pemesanan
            </p>
            <p className="font-bold text-sm sm:text-base text-[#111827]">
              {tableSession
                ? `Dine-in • Meja ${tableSession.table_number}`
                : 'Takeaway / Dine In (Scan QR Meja)'}
            </p>
          </div>
        </div>

        <Link
          to="/menu"
          className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F05A28] hover:bg-[#d94a1b] active:scale-95 text-white text-sm font-bold shadow-xs transition-all duration-150"
        >
          Pesan
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </section>

      {/* Status Ketersediaan Meja (Live) */}
      {tableStatuses.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#111827] uppercase tracking-wider">
              Ketersediaan Meja Saat Ini
            </h2>
            <div className="flex items-center gap-3 text-xs font-semibold text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Tersedia ({tableStatuses.filter((t) => t.status === 'available').length})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Terisi ({tableStatuses.filter((t) => t.status === 'occupied').length})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {tableStatuses.map((t) => {
              const isOccupied = t.status === 'occupied';
              return (
                <div
                  key={t.table_number}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                    isOccupied
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isOccupied ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'
                    }`}
                  />
                  Meja {t.table_number}
                  <span className="font-medium opacity-80">
                    ({isOccupied ? 'Terisi' : 'Tersedia'})
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Menu Terfavorit */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#111827]">
            Menu Terfavorit
          </h2>
          <Link
            to="/menu"
            className="group inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#F05A28] hover:underline"
          >
            Lihat semua
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-60 rounded-xl bg-white border border-gray-100 animate-pulse" />
            ))}
          </div>
        ) : favoriteProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500">
            Menu belum tersedia saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {favoriteProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Kategori */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#111827]">Kategori</h2>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-28 rounded-xl bg-white border border-gray-100 animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center text-sm text-gray-500">
            Belum ada kategori menu.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/menu?kategori=${cat.id}`}
                className="group bg-white rounded-xl border border-gray-100 p-4 flex flex-col items-center text-center gap-3 shadow-xs hover:shadow-md hover:-translate-y-1 active:scale-98 transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-xl bg-gray-100 group-hover:bg-orange-50 text-gray-600 group-hover:text-[#F05A28] flex items-center justify-center transition-colors duration-200">
                  <Utensils className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#111827] group-hover:text-[#F05A28] transition-colors line-clamp-1">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Banner CTA Bawah */}
      <section>
        <Link
          to="/menu"
          className="group bg-[#F05A28] hover:bg-[#df4e1d] active:scale-[0.99] rounded-2xl p-6 sm:p-8 text-white flex items-center justify-between gap-4 shadow-sm hover:shadow-md transition-all duration-200"
        >
          <div>
            <h3 className="text-lg sm:text-2xl font-extrabold">Pesan Sekarang</h3>
            <p className="text-xs sm:text-sm text-white/90 mt-1">
              Lihat menu lengkap kami dan pesan langsung dari meja atau untuk dibawa pulang
            </p>
          </div>
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/20 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </Link>
      </section>
    </div>
  );
}
