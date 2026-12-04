import { useCallback, useEffect, useMemo, useState } from 'react';
import { Boxes, Search, RefreshCw, Plus, CheckCircle2, AlertTriangle } from 'lucide-react';
import { getAllProductsAdmin, updateProduct } from '../../services/menuService';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';

export default function StockPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | low | empty
  const [savingId, setSavingId] = useState(null);
  const [draftStocks, setDraftStocks] = useState({});

  const loadProducts = useCallback(async () => {
    try {
      const data = await getAllProductsAdmin();
      setProducts(data);
      const initialDrafts = {};
      data.forEach((p) => {
        initialDrafts[p.id] = String(p.stock ?? 0);
      });
      setDraftStocks(initialDrafts);
    } catch (err) {
      console.error('Gagal memuat stok menu:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useSupabaseRealtime(['products'], loadProducts);

  const handleSaveStock = async (product, nextStockValue) => {
    const parsed = Math.max(0, Number(nextStockValue));
    if (Number.isNaN(parsed)) return;

    setSavingId(product.id);
    try {
      await updateProduct(product.id, {
        stock: parsed,
        is_available: parsed > 0,
      });
      await loadProducts();
    } catch (err) {
      alert('Gagal memperbarui stok: ' + err.message);
    } finally {
      setSavingId(null);
    }
  };

  const counts = useMemo(() => {
    const empty = products.filter((p) => (p.stock ?? 0) <= 0 || !p.is_available).length;
    const low = products.filter((p) => (p.stock ?? 0) > 0 && (p.stock ?? 0) <= 5).length;
    return { all: products.length, low, empty };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const stock = Number(p.stock ?? 0);
      const matchSearch = !q || p.name.toLowerCase().includes(q);
      if (!matchSearch) return false;
      if (filter === 'empty') return stock <= 0 || !p.is_available;
      if (filter === 'low') return stock > 0 && stock <= 5;
      return true;
    });
  }, [products, search, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 flex items-center gap-2">
            <Boxes className="w-6 h-6 text-orange-600" />
            Stok Menu
          </h1>
          <p className="text-sm text-stone-500">
            Pantau dan perbarui jumlah porsi menu yang tersedia secara real-time
          </p>
        </div>

        <button
          type="button"
          onClick={loadProducts}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 active:scale-95 text-xs font-bold text-stone-700 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Segarkan
        </button>
      </div>

      {/* Ringkasan & Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`text-left p-4 rounded-2xl border transition-all ${
            filter === 'all'
              ? 'bg-orange-50 border-orange-500 shadow-xs'
              : 'bg-white border-stone-200 hover:bg-stone-50'
          }`}
        >
          <p className="text-xs font-semibold text-stone-500">Semua Menu</p>
          <p className="text-xl font-extrabold text-stone-900 mt-0.5">{counts.all} Menu</p>
        </button>

        <button
          type="button"
          onClick={() => setFilter('low')}
          className={`text-left p-4 rounded-2xl border transition-all ${
            filter === 'low'
              ? 'bg-amber-50 border-amber-500 shadow-xs'
              : 'bg-white border-stone-200 hover:bg-stone-50'
          }`}
        >
          <p className="text-xs font-semibold text-amber-700 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            Stok Menipis (&le; 5)
          </p>
          <p className="text-xl font-extrabold text-amber-700 mt-0.5">{counts.low} Menu</p>
        </button>

        <button
          type="button"
          onClick={() => setFilter('empty')}
          className={`text-left p-4 rounded-2xl border transition-all ${
            filter === 'empty'
              ? 'bg-red-50 border-red-500 shadow-xs'
              : 'bg-white border-stone-200 hover:bg-stone-50'
          }`}
        >
          <p className="text-xs font-semibold text-red-700">Stok Habis (0)</p>
          <p className="text-xl font-extrabold text-red-700 mt-0.5">{counts.empty} Menu</p>
        </button>
      </div>

      {/* Pencarian */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama menu..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
        />
      </div>

      {/* Tabel Stok */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-sm text-stone-500">Memuat stok menu...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Tidak ada menu yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Nama Menu</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Atur Stok (Porsi)</th>
                  <th className="py-3 px-4 text-right">Tambah Cepat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((prod) => {
                  const currentStock = Number(prod.stock ?? 0);
                  const isOut = currentStock <= 0 || !prod.is_available;
                  const isBusy = savingId === prod.id;

                  return (
                    <tr key={prod.id} className="hover:bg-stone-50/60">
                      <td className="py-3 px-4 font-bold text-stone-900">{prod.name}</td>
                      <td className="py-3 px-4 text-xs text-stone-600">
                        {prod.categories?.name || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            isOut
                              ? 'bg-red-100 text-red-700'
                              : currentStock <= 5
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isOut ? 'Habis' : currentStock <= 5 ? `Menipis (${currentStock})` : `Tersedia (${currentStock})`}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={draftStocks[prod.id] ?? currentStock}
                            onChange={(e) =>
                              setDraftStocks((prev) => ({
                                ...prev,
                                [prod.id]: e.target.value,
                              }))
                            }
                            className="w-20 px-2.5 py-1.5 rounded-lg border border-stone-200 text-sm font-bold text-center"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleSaveStock(prod, draftStocks[prod.id] ?? currentStock)
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Simpan
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveStock(prod, currentStock + 10)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold"
                        >
                          <Plus className="w-3 h-3" />
                          10
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveStock(prod, currentStock + 25)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-800 text-xs font-bold"
                        >
                          <Plus className="w-3 h-3" />
                          25
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || currentStock === 0}
                          onClick={() => handleSaveStock(prod, 0)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold disabled:opacity-40"
                        >
                          Set Habis
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
