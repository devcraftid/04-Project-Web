import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, MapPin, AlertTriangle, ShoppingBag, X } from 'lucide-react';
import { getCategories, getPublicProducts } from '../../services/menuService';
import { validateTableByToken } from '../../services/tableService';
import { useCart } from '../../contexts/CartContext';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';
import ProductCard from '../../components/menu/ProductCard';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { tableSession, setTableSession, clearTableSession, totalItems } = useCart();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('kategori') || 'all'
  );
  const [tableError, setTableError] = useState('');
  const [validatingTable, setValidatingTable] = useState(false);

  const tokenParam = searchParams.get('meja') || searchParams.get('token') || '';
  const kategoriParam = searchParams.get('kategori') || '';

  // Validasi QR Meja dari parameter URL (?meja=<qr_token> atau ?token=<qr_token>)
  useEffect(() => {
    if (!tokenParam) return;

    let active = true;
    async function verifyTable() {
      setValidatingTable(true);
      setTableError('');
      try {
        const table = await validateTableByToken(tokenParam);
        if (!active) return;

        if (table) {
          setTableSession((prev) => {
            if (
              prev?.id === table.id &&
              prev?.table_number === table.table_number &&
              prev?.qr_token === tokenParam
            ) {
              return prev;
            }
            return {
              id: table.id,
              table_number: table.table_number,
              qr_token: tokenParam,
            };
          });
        } else {
          clearTableSession();
          setTableError(
            'QR Code meja tidak valid atau meja sedang tidak aktif. Anda tetap dapat memesan sebagai Takeaway.'
          );
        }
      } catch {
        if (active) {
          setTableError('Gagal memverifikasi meja. Silakan coba scan ulang QR Code.');
        }
      } finally {
        if (active) setValidatingTable(false);
      }
    }

    verifyTable();
    return () => {
      active = false;
    };
  }, [tokenParam, setTableSession, clearTableSession]);

  useEffect(() => {
    if (kategoriParam) setSelectedCategory(kategoriParam);
  }, [kategoriParam]);

  const loadMenu = useCallback(async () => {
    try {
      const [cats, prods] = await Promise.all([getCategories(), getPublicProducts()]);
      setCategories(cats);
      setProducts(prods);
    } catch (err) {
      console.error('Gagal memuat menu:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  useSupabaseRealtime(['categories', 'products'], loadMenu);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCategory =
        selectedCategory === 'all' || p.category_id === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q));
      return matchCategory && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  // Kelompokkan produk berdasarkan kategori saat tab "Semua" aktif & tidak sedang mencari
  const groupedSections = useMemo(() => {
    if (selectedCategory !== 'all' || searchQuery.trim()) {
      return null;
    }
    const groups = categories
      .map((cat) => ({
        category: cat,
        items: filteredProducts.filter((p) => p.category_id === cat.id),
      }))
      .filter((g) => g.items.length > 0);

    const uncategorized = filteredProducts.filter((p) => !p.category_id);
    if (uncategorized.length > 0) {
      groups.push({ category: { id: 'other', name: 'Lainnya' }, items: uncategorized });
    }
    return groups;
  }, [categories, filteredProducts, selectedCategory, searchQuery]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') {
      next.delete('kategori');
    } else {
      next.set('kategori', catId);
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="bg-white min-h-[75vh]">
      {/* Sticky Category Filter Bar */}
      <div className="sticky top-20 z-30 bg-white border-b border-gray-100 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 shrink-0 py-3.5">
              Kategori
            </span>
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`py-3.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                selectedCategory === 'all'
                  ? 'border-[#F05A28] text-[#F05A28]'
                  : 'border-transparent text-gray-600 hover:text-[#111827]'
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`py-3.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                  selectedCategory === cat.id
                    ? 'border-[#F05A28] text-[#F05A28]'
                    : 'border-transparent text-gray-600 hover:text-[#111827]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {searchOpen && (
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari menu..."
                className="w-36 sm:w-56 px-3 py-1.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F05A28] text-xs animate-pop"
              />
            )}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                if (searchOpen) setSearchQuery('');
              }}
              className="p-2 rounded-full text-gray-600 hover:bg-gray-100 active:scale-90 transition-all"
              aria-label="Cari Menu"
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Status Meja Dine-in */}
        {validatingTable && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium">
            Memverifikasi identitas meja dari QR Code...
          </div>
        )}

        {tableError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1">{tableError}</div>
          </div>
        )}

        {tableSession && !tableError && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between gap-3 animate-fade-up">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Pemesanan Dine-in Terverifikasi
                </p>
                <p className="font-bold text-sm">
                  Anda memesan untuk Meja {tableSession.table_number}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearTableSession}
              title="Batalkan mode meja (ganti ke Takeaway)"
              className="p-2 rounded-lg text-emerald-700 hover:bg-emerald-100 active:scale-90 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Daftar Produk */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-64 rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 p-12 text-center">
            <p className="text-gray-600 font-medium text-sm">
              Tidak ada menu yang sesuai dengan pencarian atau kategori ini.
            </p>
          </div>
        ) : groupedSections ? (
          <div className="space-y-10">
            {groupedSections.map(({ category, items }) => (
              <section key={category.id} className="space-y-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#F05A28]">
                    Menu
                  </span>
                  <h2 className="text-lg font-extrabold uppercase text-[#111827]">
                    {category.name}
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Floating Cart Bar di Mobile */}
      {totalItems > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 md:hidden animate-fade-up">
          <Link
            to="/keranjang"
            className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-[#F05A28] text-white font-bold shadow-lg active:scale-98 transition-transform"
          >
            <span className="inline-flex items-center gap-2 text-sm">
              <ShoppingBag className="w-4 h-4" />
              {totalItems} Item di Keranjang
            </span>
            <span className="text-xs bg-white text-[#F05A28] px-3 py-1 rounded-full font-extrabold">
              Lihat Keranjang
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
