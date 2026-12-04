import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag, Utensils, Check } from 'lucide-react';
import { getProductById } from '../../services/menuService';
import { useCart } from '../../contexts/CartContext';
import { formatRupiah } from '../../utils/formatters';

export default function MenuDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      try {
        const data = await getProductById(id);
        if (active) setProduct(data);
      } catch (err) {
        console.error('Gagal memuat detail menu:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  const stock = Number(product?.stock ?? 0);
  const isOutOfStock = !product?.is_available || stock <= 0;

  const handleAddToCart = () => {
    if (!product || isOutOfStock) return;
    addItem(product, quantity, notes);
    setAdded(true);
    setTimeout(() => {
      navigate('/keranjang');
    }, 600);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-80 rounded-3xl bg-orange-100/60 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-bold text-stone-800">Menu tidak ditemukan</p>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <Link
        to="/menu"
        className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-orange-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Daftar Menu
      </Link>

      <div className="bg-white rounded-3xl border border-orange-100 overflow-hidden shadow-xs grid grid-cols-1 md:grid-cols-2">
        <div className="aspect-square md:aspect-auto bg-orange-50 flex items-center justify-center overflow-hidden">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Utensils className="w-16 h-16 text-orange-300" />
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            {product.categories?.name && (
              <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
                {product.categories.name}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              {product.name}
            </h1>
            <p className="text-2xl font-extrabold text-orange-700">
              {formatRupiah(product.price)}
            </p>
            <p
              className={`text-xs font-bold ${
                isOutOfStock
                  ? 'text-red-600'
                  : stock <= 5
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {isOutOfStock ? 'Stok Habis / Tidak Tersedia' : `Stok tersedia: ${stock} porsi`}
            </p>
            <p className="text-sm text-stone-600 leading-relaxed">
              {product.description || 'Hidangan spesial racikan Waroeng RCM Kang Abuy.'}
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-orange-100">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                Catatan Khusus (Opsional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Pedas sedang, tanpa bawang goreng..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center border border-orange-200 rounded-xl bg-orange-50/40">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-stone-700 hover:text-orange-700"
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-bold text-stone-900 text-sm">{quantity}</span>
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= stock}
                  onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                  className="p-3 text-stone-700 hover:text-orange-700 disabled:opacity-40"
                  aria-label="Tambah jumlah"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl font-bold text-sm transition-colors ${
                  isOutOfStock
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    : added
                    ? 'bg-emerald-600 text-white'
                    : 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    Ditambahkan ke Keranjang
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Tambah • {formatRupiah(product.price * quantity)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
