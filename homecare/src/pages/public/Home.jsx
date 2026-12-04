import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  ShieldCheck,
  Home as HomeIcon,
  HeartHandshake,
  ArrowRight,
  Star,
  ChevronDown,
  MessageCircle,
  Check,
  MapPin,
  Receipt,
  MessageSquare,
} from 'lucide-react';
import {
  fetchActiveServices,
  fetchGallery,
  fetchApprovedTestimonials,
} from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import { groupServicesByName, buildWhatsAppDirectUrl } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ServiceCatalogCard } from '../../components/public/ServiceCatalogCard';
import { useRealtimeTable } from '../../hooks/useRealtimeTable';

const FAQS = [
  {
    q: 'Bagaimana cara melakukan pemesanan layanan pijat?',
    a: 'Pelanggan dapat melakukan pemesanan melalui website dengan memilih layanan, tanggal, dan jam yang tersedia. Setelah itu, pemesanan akan dikonfirmasi oleh pemilik.',
  },
  {
    q: 'Apakah harus melakukan booking terlebih dahulu?',
    a: 'Disarankan melakukan booking terlebih dahulu agar jadwal pelayanan dapat disesuaikan dengan waktu yang tersedia.',
  },
  {
    q: 'Apakah tersedia layanan pijat panggilan ke rumah?',
    a: 'Ya, tersedia layanan home service atau pijat panggilan ke rumah pelanggan sesuai area pelayanan.',
  },
];

const FEATURES = [
  {
    icon: HeartHandshake,
    title: 'Terapis Ramah & Telaten',
    desc: 'Pelayanan personal penuh perhatian dengan tekanan pijat yang bisa disesuaikan kebutuhan tubuh Anda.',
  },
  {
    icon: Award,
    title: 'Bersertifikat Resmi',
    desc: 'Ditangani langsung oleh terapis berpengalaman dan bersertifikat pelatihan kesehatan & terapi.',
  },
  {
    icon: HomeIcon,
    title: 'Home Service & Onsite',
    desc: 'Tersedia layanan panggilan ke rumah/apartemen/hotel maupun datang langsung ke tempat kami.',
  },
  {
    icon: ShieldCheck,
    title: 'Bersih & Higienis',
    desc: 'Menjaga kebersihan diri serta menggunakan minyak alami pilihan dan perlengkapan yang bersih.',
  },
];

export default function Home() {
  const { settings } = useSettings();
  const [services, setServices] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  async function loadHomeData(silent = false) {
    try {
      const [srv, gal, test] = await Promise.all([
        fetchActiveServices().catch(() => []),
        fetchGallery().catch(() => []),
        fetchApprovedTestimonials().catch(() => []),
      ]);
      setServices(groupServicesByName(srv).slice(0, 6));
      setGallery(gal.slice(0, 4));
      setTestimonials(test.slice(0, 3));
    } finally {
      if (!silent) setLoading(false);
    }
  }

  useEffect(() => {
    loadHomeData(false);
  }, []);

  useRealtimeTable(['services', 'gallery', 'testimonials'], () => {
    loadHomeData(true);
  });

  return (
    <div>
      {/* BRIGHT AIRY HERO SECTION */}
      <section className="bg-[#FAF7F2] pt-10 pb-16 lg:pt-16 lg:pb-24 border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F3ECE1] border border-[#E6DDD0] text-[#8C653E] text-xs font-bold tracking-[0.12em] uppercase">
                PIJAT PROFESIONAL BERSERTIFIKAT • HOME SERVICE &amp; ONSITE
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1F1D1A] leading-[1.15] tracking-tight">
                Waktunya Tubuh Anda Beristirahat
              </h1>

              <p className="text-base sm:text-lg text-[#5C554C] leading-relaxed">
                Pijat relaksasi untuk melancarkan peredaran darah dan membuat badan lebih bugar dan segar, tidur pun lebih lelap.
              </p>

              <div className="space-y-2.5 pt-1 text-sm sm:text-base text-[#1F1D1A]">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#1F7A4C]/15 text-[#1F7A4C] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>Melayani {settings.service_area}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#1F7A4C]/15 text-[#1F7A4C] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>Tarif jelas &amp; pilihan durasi fleksibel sesuai kebutuhan</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#1F7A4C]/15 text-[#1F7A4C] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>Pemesanan praktis langsung melalui WhatsApp</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href={buildWhatsAppDirectUrl(
                    settings.whatsapp_number,
                    `Halo ${settings.business_name}, saya ingin memesan layanan pijat.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1F7A4C] hover:bg-[#18633D] text-white font-semibold shadow-sm transition-all duration-300"
                >
                  <MessageCircle className="w-5 h-5" />
                  Atur Jadwal via WhatsApp
                </a>
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#A67C52] hover:bg-[#8C653E] text-white font-semibold transition-all duration-300"
                >
                  Isi Form &amp; GPS
                </Link>
                <a
                  href="#layanan"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white border border-[#E6DDD0] hover:border-[#A67C52] text-[#1F1D1A] font-medium transition-all duration-300"
                >
                  Lihat Tarif Layanan
                </a>
              </div>

              <div className="pt-1 flex items-center gap-2 text-xs sm:text-sm text-[#5C554C]">
                <ShieldCheck className="w-4 h-4 text-[#A67C52] shrink-0" />
                <span>
                  Terapis Bersertifikat • Ramah, Telaten &amp; Bersih • Privasi Terjaga
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#E6DDD0] aspect-[4/3] bg-white">
                <img
                  src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=85"
                  alt="Suasana terapi pijat relaksasi"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-5 left-5 right-5 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-[#E6DDD0] flex items-center justify-between gap-4 shadow-sm">
                  <div>
                    <p className="font-serif font-bold text-[#1F1D1A]">
                      Layanan Pribadi &amp; Panggilan
                    </p>
                    <p className="text-xs text-[#5C554C]">
                      Datang ke Tempat &amp; Home Service
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#F3ECE1] text-[#8C653E] text-xs font-semibold shrink-0">
                    {settings.opening_hours?.open || '09:00'} – {settings.opening_hours?.close || '21:00'} WIB
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="py-12 bg-white border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#FAF7F2] rounded-2xl border border-[#E6DDD0] p-6 sm:p-8">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1F1D1A] mb-5">
              Layanan Pijat Pribadi &amp; HomeCare Terpercaya
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#5C554C]">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#A67C52] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#1F1D1A] block mb-1">Jangkauan Luas</strong>
                  Melayani panggilan ke rumah/apartemen/hotel di {settings.service_area}.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Receipt className="w-5 h-5 text-[#A67C52] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#1F1D1A] block mb-1">Tarif Dijelaskan di Awal</strong>
                  Harga transparan sesuai pilihan layanan dan durasi sebelum jadwal disepakati.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageSquare className="w-5 h-5 text-[#A67C52] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#1F1D1A] block mb-1">Pemesanan Sederhana</strong>
                  Pilih layanan, kirim lokasi GPS melalui WhatsApp, lalu sepakati waktu kunjungan.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PILIHAN PERAWATAN & TARIF */}
      <section id="layanan" className="py-16 lg:py-20 bg-[#FAF7F2] border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8C653E]">
              PILIHAN PERAWATAN
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1D1A] mt-2 mb-3">
              Daftar Layanan &amp; Tarif
            </h2>
            <p className="text-sm sm:text-base text-[#5C554C]">
              Pilih jenis pijat dan durasi yang Anda inginkan, lalu pesan langsung melalui WhatsApp.
            </p>
          </div>

          {loading ? (
            <LoadingSpinner text="Memuat daftar layanan..." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {services.map((group, idx) => (
                <ServiceCatalogCard key={group.key} group={group} index={idx} />
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link
              to="/layanan"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E6DDD0] hover:border-[#A67C52] text-[#1F1D1A] text-sm font-semibold transition-all duration-300"
            >
              Lihat Semua Layanan
              <ArrowRight className="w-4 h-4 text-[#8C653E]" />
            </Link>
          </div>
        </div>
      </section>

      {/* KEUNGGULAN PELAYANAN */}
      <section className="py-16 lg:py-20 bg-white border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8C653E]">
              KEUNGGULAN KAMI
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1D1A] mt-2">
              Ketenangan dalam Setiap Sentuhan
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-7 rounded-2xl bg-[#FAF7F2] border border-[#E6DDD0] hover:border-[#A67C52] transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#F3ECE1] border border-[#E6DDD0] text-[#8C653E] flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#1F1D1A] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#5C554C] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TENTANG TERAPIS */}
      <section className="py-16 lg:py-20 bg-[#FAF7F2] border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border border-[#E6DDD0] shadow-lg aspect-[4/5] bg-white">
                <img
                  src={settings.owner_photo || '/images/owner-photo.jpg'}
                  alt="Pemilik & Terapis Utama"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8C653E]">
                TENTANG TERAPIS
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1D1A]">
                Terapis Ramah, Telaten, Berpengalaman, Profesional Dan Bersih
              </h2>
              <p className="text-[#5C554C] leading-relaxed">
                {settings.business_name} didirikan sebagai layanan pijat pribadi yang dikelola dan ditangani langsung oleh pemilik usaha bersertifikat. Setiap sesi Anda akan menerima perhatian penuh, tekanan pijat yang disesuaikan dengan kebutuhan tubuh Anda, serta kenyamanan maksimal.
              </p>
              <div className="pt-2">
                <Link
                  to="/tentang"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#A67C52] hover:bg-[#8C653E] text-white text-sm font-semibold transition-colors duration-200"
                >
                  Kenali Lebih Dekat
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CARA PEMESANAN & AREA LAYANAN */}
      <section className="py-16 lg:py-20 bg-white border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8C653E]">
                CARA BOOKING
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1D1A] mt-2">
                3 Langkah Mudah Pemesanan
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-7 rounded-2xl bg-[#FAF7F2] border border-[#E6DDD0] space-y-2">
                <span className="inline-flex w-9 h-9 rounded-full bg-[#A67C52] text-white font-bold text-sm items-center justify-center">
                  1
                </span>
                <h3 className="font-serif text-lg font-bold text-[#1F1D1A] pt-2">
                  Pilih Layanan &amp; Durasi
                </h3>
                <p className="text-sm text-[#5C554C]">
                  Pilih jenis pijat dan durasi yang Anda butuhkan dengan tarif yang jelas di awal.
                </p>
              </div>
              <div className="p-7 rounded-2xl bg-[#FAF7F2] border border-[#E6DDD0] space-y-2">
                <span className="inline-flex w-9 h-9 rounded-full bg-[#A67C52] text-white font-bold text-sm items-center justify-center">
                  2
                </span>
                <h3 className="font-serif text-lg font-bold text-[#1F1D1A] pt-2">
                  Kirim Pesanan ke WhatsApp
                </h3>
                <p className="text-sm text-[#5C554C]">
                  Klik tombol WhatsApp atau isi formulir singkat beserta lokasi GPS Anda tanpa login.
                </p>
              </div>
              <div className="p-7 rounded-2xl bg-[#FAF7F2] border border-[#E6DDD0] space-y-2">
                <span className="inline-flex w-9 h-9 rounded-full bg-[#A67C52] text-white font-bold text-sm items-center justify-center">
                  3
                </span>
                <h3 className="font-serif text-lg font-bold text-[#1F1D1A] pt-2">
                  Nikmati Sesi Relaksasi
                </h3>
                <p className="text-sm text-[#5C554C]">
                  Kami konfirmasi jadwalnya dan siap melayani di tempat kami atau datang ke rumah Anda.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#F3ECE1] rounded-3xl border border-[#E6DDD0] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8C653E]">
                AREA LAYANAN HOME SERVICE
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F1D1A]">
                {settings.service_area}
              </h3>
              <p className="text-sm text-[#5C554C]">
                Buka setiap hari Senin – Minggu, pukul {settings.opening_hours?.open || '09:00'} –{' '}
                {settings.opening_hours?.close || '21:00'} WIB. Alamat: {settings.address}.
              </p>
            </div>
            <div className="shrink-0">
              <a
                href={buildWhatsAppDirectUrl(
                  settings.whatsapp_number,
                  `Halo ${settings.business_name}, saya ingin menanyakan jadwal pijat hari ini.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#1F7A4C] hover:bg-[#18633D] text-white font-semibold shadow-sm transition-colors duration-200"
              >
                <MessageCircle className="w-5 h-5" />
                Chat WhatsApp Sekarang
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* GALERI PREVIEW */}
      {gallery.length > 0 && (
        <section className="py-16 bg-[#FAF7F2] border-b border-[#E6DDD0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8C653E]">
                  DOKUMENTASI
                </span>
                <h2 className="font-serif text-3xl font-bold text-[#1F1D1A] mt-2">
                  Galeri Suasana &amp; Perlengkapan
                </h2>
              </div>
              <Link
                to="/galeri"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8C653E] hover:underline"
              >
                Lihat Galeri Lengkap
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {gallery.map((item) => (
                <Link
                  key={item.id}
                  to="/galeri"
                  className="group relative rounded-2xl overflow-hidden aspect-square border border-[#E6DDD0] bg-white shadow-xs"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <p className="text-white text-sm font-medium">{item.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TESTIMONI */}
      {testimonials.length > 0 && (
        <section className="py-16 bg-white border-b border-[#E6DDD0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8C653E]">
                KATA PELANGGAN
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1D1A] mt-2">
                Testimoni Pelanggan
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-7 rounded-2xl bg-[#FAF7F2] border border-[#E6DDD0] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#A67C52] mb-4">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-[#A67C52]" />
                      ))}
                    </div>
                    <p className="text-sm text-[#1F1D1A]/90 leading-relaxed italic mb-5">
                      &ldquo;{t.comment}&rdquo;
                    </p>
                  </div>
                  <p className="font-serif font-bold text-[#8C653E] text-sm">
                    — {t.customer_name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ SECTION */}
      <section className="py-16 lg:py-20 bg-[#FAF7F2]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8C653E]">
              PERTANYAAN UMUM
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1D1A] mt-2">
              FAQ
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#E6DDD0] overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-[#1F1D1A]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#A67C52] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#5C554C] leading-relaxed border-t border-[#E6DDD0] pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
