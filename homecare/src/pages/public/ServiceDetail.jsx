import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, MessageCircle, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { fetchServiceBySlug } from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import { formatRupiah, buildWhatsAppDirectUrl } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { settings } = useSettings();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchServiceBySlug(slug);
        if (mounted) setService(data);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) return <LoadingSpinner fullScreen text="Memuat detail layanan..." />;

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          title="Layanan Tidak Ditemukan"
          description="Layanan yang Anda cari tidak tersedia."
          action={
            <Link
              to="/layanan"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A67C52] text-white text-sm font-bold"
            >
              Kembali ke Daftar Layanan
            </Link>
          }
        />
      </div>
    );
  }

  const quickWaMessage = `Halo ${settings.business_name}, saya ingin memesan layanan pijat:

Layanan: ${service.name}
Durasi: ${service.duration} Menit
Harga: ${formatRupiah(service.price)}

Mohon informasi ketersediaan jadwalnya. Terima kasih.`;

  return (
    <div className="py-12 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/layanan"
          className="inline-flex items-center gap-2 text-sm text-[#5C554C] hover:text-[#A67C52] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Semua Layanan
        </Link>

        <div className="bg-white rounded-3xl border border-[#E6DDD0] overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-[#FAF7F2]">
            <img
              src={
                service.image_url ||
                'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1000&q=85'
              }
              alt={service.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#E6DDD0] text-xs font-medium text-[#5C554C]">
                  <Clock className="w-3.5 h-3.5 text-[#A67C52]" />
                  Durasi {service.duration} Menit
                </span>
                <span className="px-3 py-1 rounded-full bg-[#A67C52]/15 border border-[#A67C52]/40 text-sm font-bold text-[#A67C52]">
                  {formatRupiah(service.price)}
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1D1A] mb-4">
                {service.name}
              </h1>

              <p className="text-[#5C554C] leading-relaxed mb-6 whitespace-pre-line">
                {service.description}
              </p>

              <div className="space-y-2.5 pt-4 border-t border-[#E6DDD0] text-sm text-[#1F1D1A]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#A67C52] shrink-0" />
                  <span>Terapis profesional bersertifikat &amp; ramah</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#A67C52] shrink-0" />
                  <span>Tersedia Datang ke Tempat &amp; Home Service</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#A67C52] shrink-0" />
                  <span>Pemesanan mudah langsung melalui WhatsApp</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <a
                href={buildWhatsAppDirectUrl(settings.whatsapp_number, quickWaMessage)}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#1F7A4C] hover:bg-[#18633D] text-white font-bold shadow-sm transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                Pesan Langsung via WhatsApp
              </a>
              <Link
                to={`/booking?service=${service.id}`}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] text-[#1F1D1A] hover:border-[#A67C52]/50 text-sm font-medium transition-colors"
              >
                <CalendarCheck className="w-4 h-4 text-[#A67C52]" />
                Isi Formulir Jadwal &amp; Alamat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
