import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check, Utensils, Star } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { formatRupiah } from '../../utils/formatters';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const stock = Number(product.stock ?? 0);
  const isOutOfStock = !product.is_available || stock <= 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    addItem(product, 1, '');
    setAdded(true);
    setTimeout(() => setAdded(false), 1100);
  };

  return (
    <div className="group bg-white rounded-xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-1 transition-transform duration-200 will-change-transform flex flex-col">
      <Link
        to={`/menu/${product.id}`}
        className="relative block aspect-[4/3] bg-gray-100 overflow-hidden"
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <Utensils className="w-10 h-10" />
          </div>
        )}

        {product.is_recommended && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-[#F05A28] to-orange-500 text-white shadow-xs">
            <Star className="w-2.5 h-2.5 fill-white" />
            Best
          </span>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 bg-gray-900/60 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-white/95 text-gray-900 text-xs font-bold">
              Habis
            </span>
          </div>
        )}
      </Link>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-1 mb-0.5">
            {product.categories?.name ? (
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 truncate">
                {product.categories.name}
              </span>
            ) : (
              <span />
            )}
            <span
              className={`text-[10px] font-bold shrink-0 ${
                isOutOfStock
                  ? 'text-red-600'
                  : stock <= 5
                  ? 'text-amber-600'
                  : 'text-gray-400'
              }`}
            >
              {isOutOfStock ? 'Habis' : `Stok: ${stock}`}
            </span>
          </div>
          <Link
            to={`/menu/${product.id}`}
            className="font-bold text-sm text-[#111827] hover:text-[#F05A28] transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
          <p className="font-extrabold text-sm text-[#F05A28] mt-1">
            {formatRupiah(product.price)}
          </p>
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAdd}
          className={`w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold active:scale-95 transition-all duration-150 ${
            isOutOfStock
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : added
              ? 'bg-emerald-600 text-white border border-emerald-600 animate-pop'
              : 'border border-[#F05A28] text-[#F05A28] hover:bg-[#F05A28] hover:text-white'
          }`}
        >
          {added ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Ditambah
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              Tambah
            </>
          )}
        </button>
      </div>
    </div>
  );
}
