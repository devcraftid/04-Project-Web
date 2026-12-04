import { Link } from 'react-router-dom';
import { MapPin, Clock, Phone, UtensilsCrossed, MessageCircle } from 'lucide-react';
import { STORE_INFO } from '../../utils/formatters';

export default function Footer() {
  return (
    <footer className="bg-[#111827] text-gray-300 mt-16 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <img
              src="/images/logo.png"
              alt="Logo Waroeng RCM Kang Abuy"
              className="w-14 h-14 object-contain rounded-xl bg-white p-1"
            />
            <div>
              <h3 className="font-extrabold text-base text-white leading-tight">
                WAROENG RCM
              </h3>
              <p className="text-xs font-semibold text-[#F05A28]">Kang Abuy</p>
            </div>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            {STORE_INFO.tagline}. Pesan lebih praktis lewat QR Code meja atau Takeaway langsung dari website.
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="font-bold text-white uppercase tracking-wider text-xs">
            Informasi
          </h4>
          <p className="flex items-start gap-2.5 text-gray-400">
            <MapPin className="w-4 h-4 text-[#F05A28] shrink-0 mt-0.5" />
            <span>{STORE_INFO.address}</span>
          </p>
          <p className="flex items-center gap-2.5 text-gray-400">
            <Clock className="w-4 h-4 text-[#F05A28] shrink-0" />
            <span>{STORE_INFO.hours}</span>
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="font-bold text-white uppercase tracking-wider text-xs">
            Hubungi Kami
          </h4>
          <div className="flex items-center gap-3">
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 rounded-full bg-gray-800 hover:bg-[#F05A28] text-white flex items-center justify-center transition-colors duration-200 active:scale-90"
              title="WhatsApp Waroeng RCM"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-gray-300 hover:text-white transition-colors"
            >
              {STORE_INFO.phone}
            </a>
          </div>
          <div className="pt-2 flex flex-wrap gap-4 text-xs text-gray-400">
            <Link to="/menu" className="hover:text-[#F05A28] transition-colors">
              Menu
            </Link>
            <Link to="/status-pesanan" className="hover:text-[#F05A28] transition-colors">
              Cek Pesanan
            </Link>
            <Link to="/tentang-kami" className="hover:text-[#F05A28] transition-colors">
              Kontak
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 py-4 px-4 text-center text-xs text-gray-500">
        &copy; {new Date().getFullYear()} {STORE_INFO.name}. Seluruh hak cipta dilindungi.
      </div>
    </footer>
  );
}
