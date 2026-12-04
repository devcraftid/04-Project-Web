import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Minus, ShoppingBag, AlertCircle, Utensils } from 'lucide-react';
import { getCategories, getPublicProducts } from '../../services/menuService';
import { getTables } from '../../services/tableService';
import { createAdminPosOrder } from '../../services/orderService';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';
import { formatRupiah } from '../../utils/formatters';

export default function PosPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderType, setOrderType] = useState('dine_in');
  const [tableId, setTableId] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [prods, cats, tbls] = await Promise.all([
        getPublicProducts(),
        getCategories(),
        getTables(),
      ]);
      setProducts(prods);
      setCategories(cats);
      const activeTables = tbls.filter((t) => t.status !== 'inactive');
      setTables(activeTables);
      setTableId((prev) => prev || activeTables[0]?.id || '');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useSupabaseRealtime(['products', 'tables'], load);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = selectedCategory === 'all' || p.category_id === selectedCategory;
      const matchSearch = !q || p.name.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, search]);

  const updateCartQty = (product, delta) => {
    const maxStock = Number(product.stock ?? 0);
    if (delta > 0 && (!product.is_available || maxStock <= 0)) return;

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product_id === product.id);
      if (idx === -1 && delta > 0) {
        return [
          ...prev,
          {
            product_id: product.id,
            name: product.name,
            price: Number(product.price),
            quantity: 1,
          },
        ];
      }
      if (idx === -1) return prev;
      const nextQty = Math.min(maxStock, prev[idx].quantity + delta);
      if (nextQty <= 0) {
        return prev.filter((_, i) => i !== idx);
      }
      return prev.map((item, i) => (i === idx ? { ...item, quantity: nextQty } : item));
    });
  };

  const getQty = (productId) =>
    cart.find((i) => i.product_id === productId)?.quantity || 0;

  const total = useMemo(
    () => cart.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [cart]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (cart.length === 0) {
      setError('Pilih minimal 1 menu terlebih dahulu.');
      return;
    }
    if (orderType === 'dine_in' && !tableId) {
      setError('Pilih nomor meja untuk pesanan Dine-in.');
      return;
    }

    setSaving(true);
    try {
      const created = await createAdminPosOrder({
        customerName: customerName.trim() || 'Pelanggan Walk-in',
        customerPhone: customerPhone.trim() || '-',
        orderType,
        tableId: orderType === 'dine_in' ? tableId : null,
        notes,
        items: cart,
      });

      navigate(`/admin/kasir?order=${created.id}`);
    } catch (err) {
      setError(err.message || 'Gagal membuat pesanan offline.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Kasir POS (Pesanan Offline)</h1>
        <p className="text-sm text-stone-500">
          Catat pesanan pelanggan langsung di warung tanpa menggunakan HP
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Kiri: Daftar Menu */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari menu..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-stone-500">Memuat menu...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredProducts.map((prod) => {
                const qty = getQty(prod.id);
                const stock = Number(prod.stock ?? 0);
                const isOutOfStock = !prod.is_available || stock <= 0;

                return (
                  <div
                    key={prod.id}
                    className={`bg-white p-3.5 rounded-2xl border flex items-center justify-between gap-3 shadow-2xs transition-all ${
                      isOutOfStock
                        ? 'border-stone-200 opacity-60 bg-stone-50'
                        : qty > 0
                        ? 'border-orange-500 bg-orange-50/40'
                        : 'border-stone-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-orange-50 overflow-hidden shrink-0 flex items-center justify-center">
                        {prod.image_url ? (
                          <img
                            src={prod.image_url}
                            alt={prod.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Utensils className="w-5 h-5 text-orange-300" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-stone-900 truncate">
                          {prod.name}
                        </p>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-extrabold text-orange-700">
                            {formatRupiah(prod.price)}
                          </p>
                          <span
                            className={`text-[11px] font-bold ${
                              isOutOfStock
                                ? 'text-red-600'
                                : stock <= 5
                                ? 'text-amber-600'
                                : 'text-stone-400'
                            }`}
                          >
                            • {isOutOfStock ? 'Habis' : `Stok: ${stock}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      {qty > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateCartQty(prod, -1)}
                            className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 active:scale-90"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-bold">{qty}</span>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={isOutOfStock || qty >= stock}
                        onClick={() => updateCartQty(prod, 1)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                          isOutOfStock || qty >= stock
                            ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                            : 'bg-orange-600 hover:bg-orange-700 text-white active:scale-90'
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Kanan: Detail Pesanan Offline */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4 lg:sticky lg:top-20">
            <h2 className="font-extrabold text-lg text-stone-900">Detail Pesanan</h2>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                Nama Pelanggan (Opsional)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Default: Pelanggan Walk-in"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                No. HP / WA (Opsional)
              </label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Kosongkan jika tidak ada"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                Jenis Pesanan
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOrderType('dine_in')}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    orderType === 'dine_in'
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-white text-stone-700 border-stone-200'
                  }`}
                >
                  Dine-in
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('takeaway')}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    orderType === 'takeaway'
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-white text-stone-700 border-stone-200'
                  }`}
                >
                  Takeaway
                </button>
              </div>
            </div>

            {orderType === 'dine_in' && (
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Pilih Meja
                </label>
                <select
                  value={tableId}
                  onChange={(e) => setTableId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-sm font-semibold"
                >
                  {tables.length === 0 ? (
                    <option value="">Belum ada meja aktif</option>
                  ) : (
                    tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        Meja {t.table_number} — {t.status === 'occupied' ? 'Terisi' : 'Tersedia'}
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                Catatan
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan tambahan..."
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </div>

            {cart.length > 0 && (
              <div className="border-t border-stone-100 pt-3 space-y-1.5 max-h-44 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.product_id} className="flex justify-between text-xs">
                    <span className="font-semibold text-stone-800">
                      {item.name} x{item.quantity}
                    </span>
                    <span className="font-bold text-stone-900">
                      {formatRupiah(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-stone-200 pt-3 flex justify-between items-center">
              <span className="text-sm font-bold text-stone-700">Total</span>
              <span className="text-xl font-extrabold text-orange-700">
                {formatRupiah(total)}
              </span>
            </div>

            <button
              type="submit"
              disabled={saving || cart.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 active:scale-95 disabled:bg-orange-300 text-white text-sm font-bold shadow-xs transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan & Lanjut Bayar di Kasir'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
