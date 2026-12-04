import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Utensils } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { formatRupiah } from '../../utils/formatters';

export default function CartPage() {
  const {
    items,
    tableSession,
    updateQuantity,
    removeItem,
    subtotal,
    totalItems,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-stone-900">Keranjang Masih Kosong</h1>
        <p className="text-sm text-stone-500">
          Silakan pilih menu makanan dan minuman favorit Anda terlebih dahulu.
        </p>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-sm"
        >
          Lihat Daftar Menu
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mb-6">
        Keranjang Belanja
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item, index) => (
            <div
              key={`${item.product_id}-${index}`}
              className="bg-white rounded-2xl border border-orange-100 p-4 flex items-center gap-4 shadow-xs"
            >
              <div className="w-20 h-20 rounded-xl bg-orange-50 overflow-hidden shrink-0 flex items-center justify-center">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Utensils className="w-7 h-7 text-orange-300" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-stone-900 truncate">{item.name}</h3>
                <p className="text-sm font-semibold text-orange-700">
                  {formatRupiah(item.price)}
                </p>
                {item.notes && (
                  <p className="text-xs text-stone-500 mt-0.5 italic">
                    Catatan: {item.notes}
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center border border-orange-200 rounded-xl bg-orange-50/40">
                    <button
                      type="button"
                      onClick={() => updateQuantity(index, item.quantity - 1)}
                      className="p-2 text-stone-700 hover:text-orange-700 active:scale-90 transition-transform"
                      aria-label="Kurangi"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-bold text-stone-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(index, item.quantity + 1)}
                      className="p-2 text-stone-700 hover:text-orange-700 active:scale-90 transition-transform"
                      aria-label="Tambah"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-stone-900">
                      {formatRupiah(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 active:scale-90 transition-all"
                      aria-label="Hapus item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-orange-100 p-6 h-fit shadow-xs space-y-4">
          <h2 className="font-extrabold text-lg text-stone-900">Ringkasan</h2>

          {tableSession && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
              Mode Dine-in: Meja {tableSession.table_number}
            </div>
          )}

          <div className="space-y-2 text-sm border-b border-orange-100 pb-4">
            <div className="flex justify-between text-stone-600">
              <span>Total Item</span>
              <span className="font-semibold text-stone-900">{totalItems} item</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="font-semibold text-stone-900">{formatRupiah(subtotal)}</span>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="font-bold text-stone-900">Total Harga</span>
            <span className="font-extrabold text-xl text-orange-700">
              {formatRupiah(subtotal)}
            </span>
          </div>

          <Link
            to="/checkout"
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-sm transition-colors"
          >
            Lanjut ke Checkout
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
