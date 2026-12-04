import { useEffect, useState } from 'react';
import { Star, MessageSquareQuote, MessageCircle } from 'lucide-react';
import { fetchApprovedTestimonials } from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import { formatShortDate, buildWhatsAppDirectUrl } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export default function Testimonials() {
  const { settings } = useSettings();
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchApprovedTestimonials();
        if (mounted) setTestimonials(data);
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C52]">
            TESTIMONI PELANGGAN
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1F1D1A] mt-2 mb-4">
            Cerita Kepuasan Pelanggan
          </h1>
          <p className="text-[#5C554C]">
            Ulasan jujur dari para pelanggan yang telah merasakan layanan pijat pribadi kami.
          </p>
        </div>

        {/* List */}
        {loading ? (
          <LoadingSpinner text="Memuat testimoni..." />
        ) : testimonials.length === 0 ? (
          <EmptyState
            icon={MessageSquareQuote}
            title="Belum Ada Testimoni"
            description="Ulasan pelanggan akan ditampilkan di sini."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-white p-7 rounded-2xl border border-[#E6DDD0] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-1 text-[#A67C52]">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-[#A67C52]" />
                      ))}
                    </div>
                    <span className="text-xs text-[#5C554C]">
                      {formatShortDate(t.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-[#1F1D1A]/90 leading-relaxed italic mb-6">
                    &ldquo;{t.comment}&rdquo;
                  </p>
                </div>
                <p className="font-serif font-semibold text-[#A67C52]">
                  — {t.customer_name}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Kirim Testimoni via WA */}
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#A67C52]/30 p-8 sm:p-10 text-center space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#1F1D1A]">
            Ingin Memberikan Ulasan?
          </h2>
          <p className="text-sm text-[#5C554C]">
            Bagikan pengalaman pijat Anda langsung kepada kami melalui WhatsApp.
          </p>
          <a
            href={buildWhatsAppDirectUrl(
              settings.whatsapp_number,
              `Halo ${settings.business_name}, saya ingin memberikan testimoni setelah sesi pijat:`
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1F7A4C] hover:bg-[#18633D] text-white text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Kirim Ulasan via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
