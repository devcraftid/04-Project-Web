import { Link } from 'react-router-dom';
import { Award, Heart, ShieldCheck, Compass, MessageCircle } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { buildWhatsAppDirectUrl } from '../../utils/formatters';

export default function About() {
  const { settings } = useSettings();

  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border border-[#A67C52]/40 shadow-2xl aspect-[4/5] bg-white">
              <img
                src={settings.owner_photo || '/images/owner-photo.jpg'}
                alt="Pemilik Usaha"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C52]">
              TENTANG SAYA
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1F1D1A] leading-tight">
              Terapis Ramah, Telaten, Berpengalaman, Profesional Dan Bersih
            </h1>
            <p className="text-[#5C554C] leading-relaxed text-base">
              Selamat datang di <strong className="text-[#1F1D1A]">{settings.business_name}</strong>. Usaha ini dibangun dengan dedikasi penuh untuk menghadirkan pengalaman pijat relaksasi yang tenang, privat, dan berkualitas tinggi.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-white border border-[#E6DDD0]">
                <Award className="w-5 h-5 text-[#A67C52] mb-2" />
                <h3 className="font-serif font-semibold text-[#1F1D1A] text-sm">
                  Terapis Bersertifikat &amp; Berpengalaman
                </h3>
                <p className="text-xs text-[#5C554C] mt-1">
                  Menguasai pijat relaksasi, tradisional, refleksi, serta bersertifikat pelatihan Slimming Lymphatic.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#E6DDD0]">
                <ShieldCheck className="w-5 h-5 text-[#A67C52] mb-2" />
                <h3 className="font-serif font-semibold text-[#1F1D1A] text-sm">
                  Bersih, Ramah &amp; Higienis
                </h3>
                <p className="text-xs text-[#5C554C] mt-1">
                  Selalu menjaga kebersihan, menggunakan minyak serta perlengkapan yang bersih dan aman di setiap sesi.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Visi & Misi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl p-8 lg:p-10 border border-[#E6DDD0]">
            <div className="w-11 h-11 rounded-2xl bg-[#A67C52]/15 border border-[#A67C52]/30 flex items-center justify-center text-[#A67C52] mb-5">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#1F1D1A] mb-3">
              Visi
            </h2>
            <p className="text-[#5C554C] leading-relaxed text-sm sm:text-base">
              Menjadi layanan pijat pribadi yang terpercaya, profesional, dan mengutamakan kenyamanan pelanggan.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 lg:p-10 border border-[#E6DDD0]">
            <div className="w-11 h-11 rounded-2xl bg-[#A67C52]/15 border border-[#A67C52]/30 flex items-center justify-center text-[#A67C52] mb-5">
              <Heart className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#1F1D1A] mb-3">
              Misi
            </h2>
            <ul className="space-y-2.5 text-sm sm:text-base text-[#5C554C]">
              <li>• Memberikan pelayanan berkualitas.</li>
              <li>• Mengutamakan kenyamanan dan kebersihan.</li>
              <li>• Memberikan pelayanan ramah dan profesional.</li>
              <li>• Memudahkan pelanggan dalam melakukan pemesanan.</li>
            </ul>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-[#F3ECE1] border border-[#E6DDD0] rounded-3xl p-8 sm:p-12 text-center space-y-5">
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#1F1D1A]">
            Siap Merasakan Relaksasi yang Sebenarnya?
          </h2>
          <p className="text-[#5C554C] max-w-xl mx-auto text-sm sm:text-base">
            Jadwalkan sesi pijat pribadi Anda sekarang melalui WhatsApp, baik di tempat kami maupun melalui layanan home service.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={buildWhatsAppDirectUrl(
                settings.whatsapp_number,
                `Halo ${settings.business_name}, saya ingin memesan sesi pijat.`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1F7A4C] hover:bg-[#18633D] text-white font-bold transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Pesan via WhatsApp
            </a>
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#A67C52] hover:bg-[#8C653E] text-white font-bold transition-colors"
            >
              Isi Formulir Pemesanan
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
