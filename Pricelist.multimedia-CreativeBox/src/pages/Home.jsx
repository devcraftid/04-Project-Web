import React, { useState, useEffect } from 'react';
import { ArrowRight, PlayCircle, Send, Phone, Mail, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import ClientLogoMarquee from '../components/ClientLogoMarquee';
import FaqSignedPane from '../components/FaqSignedPane';
import HeroSunlitStudio from '../components/HeroSunlitStudio';

const Home = () => {
  const [settings, setSettings] = useState(null);
  const [services, setServices] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [clients, setClients] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [advantages, setAdvantages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [formStatus, setFormStatus] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [
        { data: settingsData },
        { data: servicesData },
        { data: equipmentsData },
        { data: clientsData },
        { data: faqsData },
        { data: advData }
      ] = await Promise.all([
        supabase.from('site_settings').select('*').limit(1),
        supabase.from('services').select('*').order('order_index', { ascending: true }),
        supabase.from('rental_equipments').select('*').order('order_index', { ascending: true }),
        supabase.from('clients').select('*').order('order_index', { ascending: true }),
        supabase.from('faqs').select('*').order('order_index', { ascending: true }),
        supabase.from('advantages').select('*').order('order_index', { ascending: true })
      ]);

      if (settingsData && settingsData.length > 0) setSettings(settingsData[0]);
      if (servicesData) setServices(servicesData);
      if (equipmentsData) setEquipments(equipmentsData);
      if (clientsData) setClients(clientsData);
      if (faqsData) setFaqs(faqsData);
      if (advData) setAdvantages(advData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setFormStatus('sending...');
    try {
      const { error } = await supabase.from('contact_messages').insert([formData]);
      if (error) throw error;
      setFormStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setFormStatus(''), 3000);
    } catch (err) {
      console.error(err);
      setFormStatus('error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-secondary text-white">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-4" />
        <p className="font-semibold tracking-wider text-sm animate-pulse">Memuat Data...</p>
      </div>
    );
  }

  const heroPhotos = [
    ...services.filter((s) => s.image_url).map((s) => ({ src: s.image_url, label: s.title, tag: 'Layanan' })),
    ...equipments.filter((e) => e.image_url).map((e) => ({ src: e.image_url, label: e.name, tag: 'Equipment' })),
  ];

  const displayAdvantages = advantages.length > 0 ? advantages : [
    { title: "Terpercaya", description: "Dipakai perusahaan Lokal, Nasional dan internasional, swasta maupun pemerintah." },
    { title: "Pengalaman", description: "Lebih dari 5 Tahun dalam Menangani Live Event." },
    { title: "Terjangkau", description: "Dengan harga bersaing, Anda dapat menghemat budget acara event Anda." },
    { title: "Berkualitas", description: "Didukung oleh Crew dan peralatan yang expert dan memadai." }
  ];

  return (
    <div className="w-full max-w-full overflow-hidden bg-slate-50 font-sans">

      {/* HERO 28: SUNLIT STUDIO WITH SHADOW-CASTING ITEMS */}
      <HeroSunlitStudio settings={settings} photos={heroPhotos} />

      {/* WHY CHOOSE US - MODERN CARDS */}
      <section className="w-full relative z-20 -mt-8 sm:-mt-12 md:-mt-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mb-16 sm:mb-24 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-3xl shadow-2xl shadow-blue-900/10 overflow-hidden flex flex-col lg:flex-row border border-slate-200/80"
        >
          <div className="w-full lg:w-2/5 bg-gradient-to-br from-secondary via-[#1f2c47] to-slate-900 p-7 sm:p-10 md:p-12 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-64 h-64 bg-primary rounded-full mix-blend-overlay filter blur-[90px] opacity-25 pointer-events-none" />
            <div className="relative z-10">
              <span className="inline-block px-3.5 py-1 rounded-full bg-primary/15 border border-primary/30 font-extrabold text-primary tracking-widest text-[11px] uppercase mb-4">
                Keunggulan Utama
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-4 leading-tight text-white">
                Mitra Terpercaya Event Anda
              </h2>
              <p className="text-slate-300 leading-relaxed font-medium text-sm sm:text-base mb-8">
                Kami memadukan teknologi terkini dengan kru profesional yang berpengalaman menangani berbagai event lokal, nasional, hingga internasional.
              </p>
            </div>

            <div className="relative z-10 pt-4 border-t border-white/10">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold transition-all shadow-lg shadow-primary/20 group"
              >
                <span>TENTANG KAMI</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="w-full lg:w-3/5 p-6 sm:p-10 md:p-12 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 bg-white">
            {displayAdvantages.slice(0, 4).map((adv, idx) => (
              <div
                key={adv.id || idx}
                className="group p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-primary/60 transition-colors duration-300"
              >
                <div className="w-8 h-1 rounded-full bg-primary mb-4 group-hover:w-12 transition-all duration-300" />
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-2 leading-snug">
                  {adv.title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium">
                  {adv.description}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* SERVICES SECTION */}
      <section className="py-16 sm:py-24 bg-slate-50 border-t border-slate-200/60 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-6">
            <div className="max-w-2xl">
              <h3 className="text-amber-600 font-extrabold tracking-widest text-xs sm:text-sm mb-2 sm:mb-3 uppercase">Layanan Kami</h3>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Karya Terbaik untuk Momen Terbaik</h2>
            </div>
            <Link to="/services" className="inline-flex items-center text-sm font-extrabold text-slate-700 hover:text-amber-600 transition-colors group">
              LIHAT SEMUA LAYANAN <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {services.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 border-dashed">
              <p className="text-slate-500 font-medium">Belum ada layanan yang ditambahkan oleh Admin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((svc, index) => (
                <motion.div
                  key={svc.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group bg-white rounded-3xl overflow-hidden shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-300/60 transition-all duration-300 border border-slate-200/80"
                >
                  <div className="relative overflow-hidden aspect-[4/3] bg-slate-100">
                    <img loading="lazy" src={svc.icon_or_image_url || 'https://placehold.co/600x400?text=No+Image'} alt={svc.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-8">
                      <PlayCircle className="text-white w-10 h-10 mb-2" />
                    </div>
                  </div>
                  <div className="p-8">
                    <h3 className="text-2xl font-extrabold text-slate-900 mb-3 group-hover:text-amber-600 transition-colors">{svc.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed font-medium line-clamp-3">{svc.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RENTAL EQUIPMENT - MASONRY/GRID STYLE */}
      <section className="py-16 sm:py-24 bg-white border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-12 sm:mb-16">
          <h3 className="text-amber-600 font-extrabold tracking-widest text-xs sm:text-sm mb-2 sm:mb-3 uppercase">Rental Equipment</h3>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900">Peralatan Standar Broadcast</h2>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {equipments.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-3xl border border-slate-200 border-dashed">
              <p className="text-slate-500 font-medium">Belum ada alat yang ditambahkan oleh Admin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {equipments.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.4, delay: (index % 4) * 0.1 }}
                  className="relative rounded-2xl overflow-hidden group aspect-[4/5] sm:aspect-square bg-slate-900 shadow-md border border-slate-200"
                >
                  <img loading="lazy" src={item.image_url || 'https://placehold.co/500x500?text=No+Image'} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent flex flex-col justify-end p-3 sm:p-5 md:p-6 transition-transform duration-300">
                    <h4 className="text-white font-extrabold text-sm sm:text-lg md:text-xl mb-1 sm:mb-2 drop-shadow-md">{item.title}</h4>
                    <p className="text-slate-200 text-[10.5px] sm:text-xs md:text-sm font-medium line-clamp-2 drop-shadow-sm">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-12 sm:mt-16 flex justify-center">
            <Link to="/price-list" className="inline-flex justify-center items-center bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3.5 sm:py-4 px-8 sm:px-10 rounded-full text-sm transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 tracking-wider w-full sm:w-auto text-center">
              LIHAT PRICE LIST LENGKAP
            </Link>
          </div>
        </div>
      </section>

      {/* CLIENTS MARQUEE (TWO DIRECTIONS) */}
      <ClientLogoMarquee
        clients={clients}
        eyebrow="Telah Dipercaya Oleh Berbagai Perusahaan & Instansi"
        fadeColorClass="from-slate-50"
        sectionClassName="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/60"
      />

      {/* CONTACT FORM SECTION */}
      <section className="w-full bg-secondary py-16 sm:py-24 relative z-10 overflow-hidden border-t border-white/10">
        <div className="absolute -top-24 right-0 w-[460px] h-[460px] bg-primary rounded-full mix-blend-overlay filter blur-[130px] opacity-20 pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-[380px] h-[380px] bg-blue-500 rounded-full mix-blend-overlay filter blur-[130px] opacity-15 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Heading & Direct Channels */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5 text-white space-y-6"
            >
              <div>
                <span className="inline-block px-3.5 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary font-extrabold tracking-widest text-xs uppercase mb-3">
                  Mari Berdiskusi
                </span>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
                  Kirim Pesan Untuk Kami.
                </h2>
                <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
                  Ceritakan kebutuhan event, jadwal produksi, atau konsultasi paket multimedia Anda. Tim kami siap membantu merencanakan eksekusi terbaik.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {settings?.wa_number && (
                  <a
                    href={`https://wa.me/${settings.wa_number.replace(/\D/g, '')}?text=${encodeURIComponent('Halo Creative Box, saya ingin berdiskusi mengenai layanan multimedia & event.')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-primary/40 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                      <Phone size={18} />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        WhatsApp Langsung
                      </span>
                      <span className="block text-sm font-bold text-white group-hover:text-primary transition-colors truncate">
                        {settings.wa_number}
                      </span>
                    </div>
                  </a>
                )}

                {settings?.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-primary/40 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                      <Mail size={18} />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Email Resmi
                      </span>
                      <span className="block text-sm font-bold text-white group-hover:text-primary transition-colors truncate">
                        {settings.email}
                      </span>
                    </div>
                  </a>
                )}

                {settings?.address && (
                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin size={18} />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Studio
                      </span>
                      <span className="block text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {settings.address}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Right: Crisp White Form Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-7"
            >
              <form
                onSubmit={handleContactSubmit}
                className="bg-white text-foreground p-6 sm:p-8 md:p-10 rounded-3xl shadow-2xl border border-slate-100 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label htmlFor="home-contact-name" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Nama Lengkap <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="home-contact-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Nama Anda"
                      className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-foreground placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/15 transition-all font-medium text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="home-contact-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Alamat Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="home-contact-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="nama@email.com"
                      className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-foreground placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/15 transition-all font-medium text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="home-contact-subject" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Subjek Pesan <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="home-contact-subject"
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Contoh: Konsultasi Live Streaming Event"
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-foreground placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/15 transition-all font-medium text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="home-contact-message" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Detail Pesan <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="home-contact-message"
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tulis tanggal acara, lokasi, dan kebutuhan Anda..."
                    rows={4}
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-foreground placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/15 transition-all font-medium text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formStatus === 'sending...'}
                  className="w-full bg-gradient-to-r from-primary to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold py-4 px-6 rounded-xl text-sm transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                >
                  {formStatus === 'sending...' ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                      <span>MENGIRIM PESAN...</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>KIRIM PESAN SEKARANG</span>
                    </>
                  )}
                </button>

                {formStatus === 'success' && (
                  <div className="flex items-center gap-2.5 text-emerald-800 text-xs sm:text-sm font-semibold bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl">
                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                    <span>Pesan berhasil dikirim! Tim kami akan segera menghubungi Anda.</span>
                  </div>
                )}

                {formStatus === 'error' && (
                  <div className="flex items-center gap-2.5 text-rose-800 text-xs sm:text-sm font-semibold bg-rose-50 border border-rose-200 p-3.5 rounded-xl">
                    <AlertCircle size={18} className="text-rose-600 shrink-0" />
                    <span>Gagal mengirim pesan. Silakan coba lagi atau hubungi via WhatsApp.</span>
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ 11: QUESTION LIST WITH A SIGNED ANSWER PANE */}
      <FaqSignedPane faqs={faqs} waNumber={settings?.wa_number} logoUrl={settings?.logo_url} />

    </div>
  );
};

export default Home;
