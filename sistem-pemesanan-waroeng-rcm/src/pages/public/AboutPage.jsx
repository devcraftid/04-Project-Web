import { MapPin, Clock, Phone, UtensilsCrossed } from 'lucide-react';
import { STORE_INFO } from '../../utils/formatters';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-white rounded-3xl border border-orange-100 p-6 sm:p-10 shadow-xs space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
          <UtensilsCrossed className="w-3.5 h-3.5" />
          Tentang Warung
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-stone-900">
          {STORE_INFO.name}
        </h1>
        <p className="text-stone-600 leading-relaxed text-sm sm:text-base">
          Waroeng RCM Kang Abuy adalah usaha kuliner yang berlokasi di Cisauk, Kabupaten Tangerang.
          Kami menghadirkan aneka hidangan Nusantara rumahan dengan cita rasa autentik, porsi pas,
          dan harga yang ramah untuk semua kalangan. Kini pelanggan dapat memesan dengan mudah
          melalui QR Code di setiap meja (Dine-in) maupun pemesanan Takeaway langsung dari website.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-orange-100 p-6 space-y-5 shadow-xs">
          <h2 className="text-lg font-extrabold text-stone-900">Informasi &amp; Kontak</h2>

          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-stone-500 uppercase">Alamat</p>
              <p className="text-sm text-stone-800 mt-0.5">{STORE_INFO.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-stone-500 uppercase">Jam Operasional</p>
              <p className="text-sm text-stone-800 mt-0.5">{STORE_INFO.hours}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-stone-500 uppercase">WhatsApp</p>
              <a
                href={STORE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-bold text-orange-700 hover:underline mt-0.5 inline-block"
              >
                {STORE_INFO.phone} — Hubungi via WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-orange-100 overflow-hidden shadow-xs min-h-[280px]">
          <iframe
            title="Lokasi Waroeng RCM Kang Abuy"
            src={STORE_INFO.mapsEmbedUrl}
            className="w-full h-full min-h-[280px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
