import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MessageCircle, ArrowUpRight, HeartHandshake } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { formatRupiah, buildWhatsAppDirectUrl } from '../../utils/formatters';

export function ServiceCatalogCard({ group, index }) {
  const { settings } = useSettings();
  const variants = group.variants || [];
  const [selectedId, setSelectedId] = useState(variants[0]?.id || '');
  const activeVariant =
    variants.find((v) => v.id === selectedId) || variants[0];

  if (!activeVariant) return null;

  const quickWaMessage = `Halo ${settings.business_name}, saya ingin memesan layanan pijat:

Layanan: ${group.name}
Durasi: ${activeVariant.duration} Menit
Harga: ${formatRupiah(activeVariant.price)}

Mohon informasi ketersediaan jadwalnya. Terima kasih.`;

  const numberLabel =
    typeof index === 'number'
      ? `${String(index + 1).padStart(2, '0')} / LAYANAN`
      : 'PILIHAN LAYANAN';

  return (
    <article className="bg-white rounded-2xl border border-[#E6DDD0] hover:border-[#A67C52] p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col">
      {/* Header: Icon + Number */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="w-11 h-11 rounded-2xl bg-[#F3ECE1] border border-[#E6DDD0] text-[#8C653E] flex items-center justify-center shrink-0">
          <HeartHandshake className="w-5 h-5" />
        </div>
        <span className="px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#E6DDD0] text-[11px] font-semibold tracking-wider text-[#8C653E]">
          {numberLabel}
        </span>
      </div>

      {/* Duration & Price */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C554C]">
          <Clock className="w-3.5 h-3.5 text-[#A67C52]" />
          {activeVariant.duration} Menit
        </span>
        <span className="font-bold text-[#8C653E] text-lg">
          {formatRupiah(activeVariant.price)}
        </span>
      </div>

      {/* Title & Description */}
      <h3 className="font-serif text-xl font-bold text-[#1F1D1A] mb-2">
        {group.name}
      </h3>

      <p className="text-sm text-[#5C554C] line-clamp-3 mb-5 flex-1 leading-relaxed">
        {activeVariant.description || group.description}
      </p>

      {/* Pilihan Durasi & Harga */}
      {variants.length > 1 && (
        <div className="mb-5 space-y-2">
          <p className="text-xs font-semibold text-[#1F1D1A]">
            Pilih Durasi &amp; Tarif:
          </p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => {
              const isSelected = v.id === activeVariant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedId(v.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#A67C52] border-[#A67C52] text-white'
                      : 'bg-[#FAF7F2] border-[#E6DDD0] text-[#1F1D1A] hover:border-[#A67C52]'
                  }`}
                >
                  {v.duration} mnt • {formatRupiah(v.price)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2.5 pt-3 border-t border-[#E6DDD0]">
        <a
          href={buildWhatsAppDirectUrl(settings.whatsapp_number, quickWaMessage)}
          target="_blank"
          rel="noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#1F7A4C] hover:bg-[#18633D] text-white text-sm font-semibold transition-colors duration-200"
        >
          <MessageCircle className="w-4 h-4" />
          Pesan via WhatsApp
        </a>
        <div className="flex items-center gap-2">
          <Link
            to={`/layanan/${activeVariant.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] text-xs font-medium text-[#1F1D1A] hover:border-[#A67C52] transition-colors"
          >
            Detail
            <ArrowUpRight className="w-3.5 h-3.5 text-[#8C653E]" />
          </Link>
          <Link
            to={`/booking?service=${activeVariant.id}`}
            className="flex-1 text-center py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] text-xs font-semibold text-[#8C653E] hover:bg-[#F3ECE1] transition-colors"
          >
            Isi Form &amp; GPS
          </Link>
        </div>
      </div>
    </article>
  );
}
