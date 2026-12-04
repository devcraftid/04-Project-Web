import { Phone, Clock, MapPin, Navigation, MessageCircle } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { buildWhatsAppDirectUrl } from '../../utils/formatters';

export default function Contact() {
  const { settings } = useSettings();
  const openTime = settings.opening_hours?.open || '09:00';
  const closeTime = settings.opening_hours?.close || '21:00';
  const operatingDays = Array.isArray(settings.operating_days)
    ? settings.operating_days.join(', ')
    : 'Setiap Hari';

  const mapsEmbedUrl =
    'https://maps.google.com/maps?q=-6.2720833,106.7441667&t=&z=17&ie=UTF8&iwloc=&output=embed';
  const mapsExternalUrl =
    'https://www.google.com/maps?q=-6.2720833,106.7441667&z=17&hl=en';

  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C52]">
            HUBUNGI KAMI
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1F1D1A] mt-2 mb-4">
            Kontak &amp; Lokasi
          </h1>
          <p className="text-[#5C554C]">
            Hubungi kami langsung melalui WhatsApp untuk konsultasi layanan, ketersediaan jadwal, atau pemesanan Home Service.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Info Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-[#E6DDD0] p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#A67C52]/15 border border-[#A67C52]/30 flex items-center justify-center text-[#A67C52] shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-semibold text-[#1F1D1A]">WhatsApp</h3>
                <p className="text-sm text-[#5C554C] mt-1">
                  +{settings.whatsapp_number} / 085133841771
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6DDD0] p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#A67C52]/15 border border-[#A67C52]/30 flex items-center justify-center text-[#A67C52] shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-semibold text-[#1F1D1A]">Jam Operasional</h3>
                <p className="text-sm text-[#5C554C] mt-1">
                  {openTime} – {closeTime} WIB
                </p>
                <p className="text-xs text-[#5C554C] mt-1">Hari: {operatingDays}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6DDD0] p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#A67C52]/15 border border-[#A67C52]/30 flex items-center justify-center text-[#A67C52] shrink-0">
                <Navigation className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-semibold text-[#1F1D1A]">
                  Area Pelayanan Home Service
                </h3>
                <p className="text-sm text-[#5C554C] mt-1">
                  {settings.service_area}
                </p>
              </div>
            </div>

            {settings.address && (
              <div className="bg-white rounded-2xl border border-[#E6DDD0] p-6 flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#A67C52]/15 border border-[#A67C52]/30 flex items-center justify-center text-[#A67C52] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-semibold text-[#1F1D1A]">Alamat Tempat</h3>
                  <p className="text-sm text-[#5C554C] mt-1">{settings.address}</p>
                  <a
                    href={mapsExternalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-xs font-semibold text-[#A67C52] hover:underline mt-1.5"
                  >
                    Buka di Google Maps &rarr;
                  </a>
                </div>
              </div>
            )}

            <a
              href={buildWhatsAppDirectUrl(
                settings.whatsapp_number,
                `Halo ${settings.business_name}, saya ingin berkonsultasi mengenai layanan pijat.`
              )}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-2xl bg-[#1F7A4C] hover:bg-[#18633D] text-white font-bold shadow-md transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Chat via WhatsApp Sekarang
            </a>
          </div>

          {/* Google Maps */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6DDD0] overflow-hidden shadow-xl min-h-[380px]">
            <iframe
              title="Lokasi Usaha"
              src={mapsEmbedUrl}
              className="w-full h-full min-h-[380px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
