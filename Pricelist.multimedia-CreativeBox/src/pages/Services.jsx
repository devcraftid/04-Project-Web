import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { ArrowRight, MessageCircle } from 'lucide-react';
import ClientLogoMarquee from '../components/ClientLogoMarquee';

const Services = () => {
  const [services, setServices] = useState([]);
  const [clients, setClients] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [
        { data: servicesData },
        { data: clientsData },
        { data: settingsData }
      ] = await Promise.all([
        supabase.from('services').select('*').order('order_index', { ascending: true }),
        supabase.from('clients').select('*').order('order_index', { ascending: true }),
        supabase.from('site_settings').select('*').limit(1)
      ]);

      if (servicesData) setServices(servicesData);
      if (clientsData) setClients(clientsData);
      if (settingsData && settingsData.length > 0) setSettings(settingsData[0]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-secondary font-bold">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mr-3" />
        Memuat Layanan...
      </div>
    );
  }

  const heroBg =
    settings?.hero_image_url ||
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=80';
  const cleanWa = (settings?.wa_number || '6287772486006').replace(/\D/g, '');

  return (
    <div className="w-full max-w-full overflow-hidden bg-background text-foreground font-sans">
      {/* HERO BANNER */}
      <section className="relative w-full min-h-[300px] sm:min-h-[380px] pt-24 sm:pt-28 pb-12 flex items-center justify-center overflow-hidden bg-secondary">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center opacity-35 scale-105"
          style={{ backgroundImage: `url('${heroBg}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/90 via-secondary/80 to-secondary z-0" />

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 text-center px-4 max-w-3xl mx-auto"
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary text-xs font-extrabold uppercase tracking-widest mb-3">
            Our Services
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight uppercase">
            Layanan Produksi Kami
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3 max-w-xl mx-auto">
            Solusi multimedia profesional untuk event korporat, seminar, konser, hingga live broadcast multi-kamera.
          </p>
          <div className="w-20 h-1 bg-gradient-to-r from-primary to-amber-300 mx-auto mt-5 rounded-full" />
        </motion.div>
      </section>

      {/* OUR SERVICES GRID */}
      <section className="py-14 sm:py-20 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14">
          <div>
            <p className="text-amber-600 font-extrabold text-xs sm:text-sm uppercase tracking-widest mb-2">
              Our Services
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-secondary tracking-tight">
              Karya Terbaik untuk Setiap Momen
            </h2>
          </div>
          <Link
            to="/price-list"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-secondary hover:text-primary transition-colors group self-start md:self-auto"
          >
            <span>Lihat Daftar Harga</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {services.length === 0 ? (
          <div className="text-center py-14 text-slate-500 bg-white border border-dashed border-slate-200 rounded-3xl">
            Belum ada layanan yang ditambahkan oleh Admin.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {services.map((svc, idx) => (
              <motion.div
                key={svc.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (idx % 6) * 0.06 }}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-lg shadow-slate-900/5 hover:border-primary/60 hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative overflow-hidden aspect-[4/3] bg-slate-100">
                  <img
                    loading="lazy"
                    src={svc.icon_or_image_url || 'https://placehold.co/600x400?text=No+Image'}
                    alt={svc.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-secondary/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                <div className="p-6 sm:p-7 flex-1 flex flex-col">
                  <div className="w-8 h-1 rounded-full bg-primary mb-4 group-hover:w-12 transition-all duration-300" />
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-2 group-hover:text-amber-600 transition-colors leading-snug">
                    {svc.title}
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed flex-1">
                    {svc.description}
                  </p>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <a
                      href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(`Halo Creative Box, saya ingin berkonsultasi mengenai layanan ${svc.title}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-secondary hover:text-amber-600 transition-colors"
                    >
                      <MessageCircle size={14} className="text-primary" />
                      <span>Konsultasi Layanan</span>
                    </a>
                    <Link
                      to="/price-list"
                      className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-secondary transition-colors"
                    >
                      <span>Pricelist</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* OUR CLIENTS SECTION */}
      <ClientLogoMarquee
        clients={clients}
        eyebrow="Trust and Worth"
        title="Our Clients"
        emptyText="Belum ada klien yang ditambahkan oleh Admin."
        fadeColorClass="from-background"
        sectionClassName="py-12 sm:py-16 md:py-24 bg-background border-t border-slate-100"
      />
    </div>
  );
};

export default Services;
