import { useEffect, useMemo, useState } from 'react';
import { X, Search, Plus, Minus, ShoppingBag, AlertCircle } from 'lucide-react';
import { getPublicProducts } from '../../services/menuService';
import { getTables } from '../../services/tableService';
import { createAdminPosOrder } from '../../services/orderService';
import { formatRupiah } from '../../utils/formatters';

export default function PosOrderModal({ open, onClose, onCreated }) {
  const [products, setProducts] = useState([]);
  const [tables, setTables] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderType, setOrderType] = useState('dine_in');
  const [tableId, setTableId] = useState('');
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    async function load() {
      try {
        const [prods, tbls] = await Promise.all([getPublicProducts(), getTables()]);
        setProducts(prods);
        const activeTables = tbls.filter((t) => t.status !== 'inactive');
        setTables(activeTables);
        if (activeTables.length > 0 && !tableId) {
          setTableId(activeTables[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    }
    load();
  }, [open, tableId]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, search]);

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

      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
      onCreated?.(created.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal membuat pesanan offline.');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto no-print">
      <div className="bg-white rounded-2xl w-full max-w-4xl p-6 shadow-xl space-y-5 my-6 max-h-[92vh] flex flex-col animate-pop">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">
              Buat Pesanan Offline (Kasir POS)
            </h2>
            <p className="text-xs text-stone-500">
              Untuk pelanggan walk-in yang memesan langsung di warung tanpa HP
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-5 overflow-y-auto pr-1">
          {/* Kolom Kiri: Pilih Menu */}
          <div className="lg:col-span-3 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari menu..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
              {filteredProducts.map((prod) => {
                const qty = getQty(prod.id);
                const stock = Number(prod.stock ?? 0);
                const isOutOfStock = !prod.is_available || stock <= 0;

                return (
                  <div
                    key={prod.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                      isOutOfStock
                        ? 'border-stone-200 opacity-60 bg-stone-50'
                        : qty > 0
                        ? 'border-orange-500 bg-orange-50/50'
                        : 'border-stone-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-xs text-stone-900 truncate">
                        {prod.name}
                      </p>
                      <p className="text-xs font-semibold text-orange-700">
                        {formatRupiah(prod.price)}{' '}
                        <span
                          className={`text-[10px] ${
                            isOutOfStock
                              ? 'text-red-600'
                              : stock <= 5
                              ? 'text-amber-600'
                              : 'text-stone-400'
                          }`}
                        >
                          ({isOutOfStock ? 'Habis' : `Stok: ${stock}`})
                        </span>
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      {qty > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateCartQty(prod, -1)}
                            className="w-7 h-7 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 active:scale-90"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold">{qty}</span>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={isOutOfStock || qty >= stock}
                        onClick={() => updateCartQty(prod, 1)}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                          isOutOfStock || qty >= stock
                            ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                            : 'bg-orange-600 text-white active:scale-90'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kolom Kanan: Data Pelanggan & Ringkasan */}
          <div className="lg:col-span-2 bg-stone-50 rounded-2xl p-4 space-y-3.5 h-fit">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                Nama Pelanggan (Opsional)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Default: Pelanggan Walk-in"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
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
                className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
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
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm font-semibold"
                >
                  {tables.length === 0 ? (
                    <option value="">Belum ada meja aktif</option>
                  ) : (
                    tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        Meja {t.table_number}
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
                className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
              />
            </div>

            <div className="border-t border-stone-200 pt-3 flex justify-between items-center">
              <span className="text-xs font-bold text-stone-600">Total ({cart.length} menu)</span>
              <span className="text-lg font-extrabold text-orange-700">
                {formatRupiah(total)}
              </span>
            </div>

            <button
              type="submit"
              disabled={saving || cart.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-orange-300 text-white text-sm font-bold shadow-xs"
            >
              <ShoppingBag className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan & Lanjut Bayar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
