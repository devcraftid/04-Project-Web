import { useEffect, useState } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import { fetchGallery } from '../../services/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchGallery();
        if (mounted) setItems(data);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C52]">
            DOKUMENTASI
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1F1D1A] mt-2 mb-4">
            Galeri Suasana &amp; Layanan
          </h1>
          <p className="text-[#5C554C]">
            Intip kenyamanan ruang terapi, perlengkapan pijat higienis, dan suasana tenang yang kami hadirkan untuk Anda.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner text="Memuat galeri..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title="Galeri Masih Kosong"
            description="Dokumentasi foto tempat dan layanan akan segera ditambahkan."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="group text-left bg-white rounded-2xl border border-[#E6DDD0] hover:border-[#A67C52]/50 overflow-hidden shadow-sm transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FAF7F2]">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-lg font-semibold text-[#1F1D1A] mb-1">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-sm text-[#5C554C] line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white border border-[#E6DDD0] rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-[#1F1D1A] flex items-center justify-center transition-colors"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="max-h-[75vh] bg-black flex items-center justify-center">
              <img
                src={selected.image_url}
                alt={selected.title}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <div className="p-6 bg-white">
              <h3 className="font-serif text-xl font-semibold text-[#1F1D1A]">
                {selected.title}
              </h3>
              {selected.description && (
                <p className="text-sm text-[#5C554C] mt-1">{selected.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
