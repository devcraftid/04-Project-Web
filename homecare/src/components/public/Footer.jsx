import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, MessageCircle } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { buildWhatsAppDirectUrl } from '../../utils/formatters';
import { BrandLogo } from '../common/BrandLogo';

const FOOTER_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/layanan', label: 'Layanan & Tarif' },
  { to: '/tentang', label: 'Tentang Saya' },
  { to: '/galeri', label: 'Galeri' },
  { to: '/testimoni', label: 'Testimoni' },
  { to: '/kontak', label: 'Kontak' },
];

export function Footer() {
  const { settings } = useSettings();
  const openTime = settings.opening_hours?.open || '09:00';
  const closeTime = settings.opening_hours?.close || '21:00';

  return (
    <footer className="bg-[#F3ECE1] text-[#1F1D1A] pt-16 pb-8 border-t border-[#E6DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#DFD4C4]">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              {settings.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={settings.business_name}
                  className="w-10 h-10 rounded-full object-cover border border-[#A67C52]/50"
                />
              ) : (
                <BrandLogo className="w-10 h-10" />
              )}
              <div>
                <span className="font-serif text-xl font-bold tracking-tight text-[#1F1D1A] block leading-none">
                  {settings.business_name}
                </span>
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#8C653E] mt-1 block font-medium">
                  Pijat Profesional Bersertifikat
                </span>
              </div>
            </div>
            <p className="text-sm text-[#5C554C] leading-relaxed max-w-sm">
              {settings.description}
            </p>
          </div>

          {/* Menu */}
          <div className="lg:col-span-2">
            <h4 className="font-serif text-base font-bold text-[#1F1D1A] mb-4">
              Menu
            </h4>
            <ul className="space-y-2.5 text-sm text-[#5C554C]">
              {FOOTER_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="hover:text-[#8C653E] hover:translate-x-0.5 inline-block transition-all duration-200 font-medium"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak & Jam Buka */}
          <div className="lg:col-span-3">
            <h4 className="font-serif text-base font-bold text-[#1F1D1A] mb-4">
              Kontak &amp; Jam Buka
            </h4>
            <ul className="space-y-3.5 text-sm text-[#5C554C]">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#8C653E] shrink-0 mt-1" />
                <a
                  href={buildWhatsAppDirectUrl(settings.whatsapp_number)}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#1F1D1A] font-medium transition-colors"
                >
                  +{settings.whatsapp_number} / 085133841771
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#8C653E] shrink-0 mt-1" />
                <span>
                  {openTime} – {closeTime} WIB (Senin – Minggu)
                </span>
              </li>
              {settings.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#8C653E] shrink-0 mt-1" />
                  <span className="leading-relaxed">{settings.address}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Pemesanan Cepat */}
          <div className="lg:col-span-3">
            <div className="p-5 rounded-2xl bg-white border border-[#E6DDD0] shadow-xs space-y-3.5">
              <h4 className="font-serif text-base font-bold text-[#1F1D1A]">
                Pemesanan Cepat
              </h4>
              <p className="text-xs text-[#5C554C] leading-relaxed">
                Jadwalkan sesi pijat Anda langsung melalui WhatsApp atau formulir lokasi GPS.
              </p>
              <div className="space-y-2">
                <a
                  href={buildWhatsAppDirectUrl(
                    settings.whatsapp_number,
                    `Halo ${settings.business_name}, saya ingin memesan layanan pijat.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F7A4C] hover:bg-[#18633D] text-white text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat WhatsApp
                </a>
                <Link
                  to="/booking"
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] hover:border-[#A67C52] text-[#8C653E] text-xs font-semibold transition-colors"
                >
                  Isi Form &amp; GPS
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C554C]">
          <p>
            &copy; {new Date().getFullYear()} {settings.business_name} — Pijat Profesional Bersertifikat.
          </p>
          <div className="flex items-center gap-5 font-medium">
            <Link to="/layanan" className="hover:text-[#8C653E] transition-colors">
              Tarif Layanan
            </Link>
            <Link to="/booking" className="hover:text-[#8C653E] transition-colors">
              Pesan Sekarang
            </Link>
            <Link to="/kontak" className="hover:text-[#8C653E] transition-colors">
              Lokasi
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
