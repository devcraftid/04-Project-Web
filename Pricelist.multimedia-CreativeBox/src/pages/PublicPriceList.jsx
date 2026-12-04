import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { CheckCircle2, ArrowRight, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const CARD_THEMES = [
  {
    headerGrad: 'bg-gradient-to-br from-sky-600 via-blue-600 to-indigo-700',
    priceBg: 'bg-gradient-to-b from-sky-50/90 to-white',
    border: 'border-sky-200/90 hover:border-sky-400',
    shadow: 'shadow-sky-500/10 hover:shadow-sky-500/20',
    accentText: 'text-sky-700 dark:text-sky-400',
    checkText: 'text-sky-600 dark:text-sky-400',
    btn: 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white shadow-lg shadow-sky-600/25',
  },
  {
    headerGrad: 'bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800',
    priceBg: 'bg-gradient-to-b from-emerald-50/90 to-white',
    border: 'border-emerald-200/90 hover:border-emerald-400',
    shadow: 'shadow-emerald-500/10 hover:shadow-emerald-500/20',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    checkText: 'text-emerald-600 dark:text-emerald-400',
    btn: 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white shadow-lg shadow-emerald-600/25',
  },
  {
    headerGrad: 'bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700',
    priceBg: 'bg-gradient-to-b from-indigo-50/90 to-white',
    border: 'border-indigo-200/90 hover:border-indigo-400',
    shadow: 'shadow-indigo-500/10 hover:shadow-indigo-500/20',
    accentText: 'text-indigo-700 dark:text-indigo-400',
    checkText: 'text-indigo-600 dark:text-indigo-400',
    btn: 'bg-gradient-to-r from-indigo-600 to-violet-700 hover:from-indigo-700 hover:to-violet-800 text-white shadow-lg shadow-indigo-600/25',
  },
  {
    headerGrad: 'bg-gradient-to-br from-cyan-600 via-teal-600 to-emerald-700',
    priceBg: 'bg-gradient-to-b from-cyan-50/90 to-white',
    border: 'border-cyan-200/90 hover:border-cyan-400',
    shadow: 'shadow-cyan-500/10 hover:shadow-cyan-500/20',
    accentText: 'text-cyan-700 dark:text-cyan-400',
    checkText: 'text-cyan-600 dark:text-cyan-400',
    btn: 'bg-gradient-to-r from-cyan-600 to-teal-700 hover:from-cyan-700 hover:to-teal-800 text-white shadow-lg shadow-cyan-600/25',
  },
  {
    headerGrad: 'bg-gradient-to-br from-rose-600 via-pink-600 to-fuchsia-700',
    priceBg: 'bg-gradient-to-b from-rose-50/90 to-white',
    border: 'border-rose-200/90 hover:border-rose-400',
    shadow: 'shadow-rose-500/10 hover:shadow-rose-500/20',
    accentText: 'text-rose-700 dark:text-rose-400',
    checkText: 'text-rose-600 dark:text-rose-400',
    btn: 'bg-gradient-to-r from-rose-600 to-pink-700 hover:from-rose-700 hover:to-pink-800 text-white shadow-lg shadow-rose-600/25',
  },
];

export default function PublicPriceList() {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [waNumber, setWaNumber] = useState('6287772486006');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [{ data: itemsData, error }, { data: settingsData }] = await Promise.all([
        supabase.from('pricelist_items').select('*').order('order_index', { ascending: true }),
        supabase.from('site_settings').select('wa_number').limit(1),
      ]);

      if (!error && itemsData) {
        setItems(itemsData);
      }
      if (settingsData && settingsData.length > 0 && settingsData[0].wa_number) {
        setWaNumber(settingsData[0].wa_number);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Semua', ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))];

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get('tab');
    if (tabParam && items.some((i) => i.category === tabParam)) {
      setActiveCategory(tabParam);
    }
  }, [location.search, items]);

  const activeItems =
    activeCategory === 'Semua'
      ? items
      : items.filter((item) => item.category === activeCategory);

  const cleanWa = waNumber.replace(/\D/g, '') || '6287772486006';

  const handlePesan = (item) => {
    const text = encodeURIComponent(
      `Halo Admin Multimedia Creative Box, saya tertarik untuk memesan:\n\n*Kategori:* ${item.category}\n*Paket/Item:* ${item.name}\n*Harga:* Rp ${item.price}\n\nMohon info ketersediaan jadwal dan detail pemesanannya. Terima kasih.`
    );
    window.open(`https://wa.me/${cleanWa}?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-screen w-full max-w-full bg-gradient-to-b from-slate-50 via-amber-50/20 to-slate-100 text-foreground font-sans pt-28 sm:pt-32 md:pt-36 pb-20 sm:pb-28 relative overflow-hidden">
      {/* Decorative Ambient Color Blobs */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-72 bg-gradient-to-r from-primary/15 via-amber-400/10 to-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full bg-secondary/10 dark:bg-primary/15 border border-secondary/15 dark:border-primary/30 text-secondary dark:text-primary text-xs font-extrabold uppercase tracking-widest mb-3">
            Daftar Harga Layanan
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-secondary via-blue-900 to-sky-700 dark:from-white dark:via-slate-100 dark:to-amber-300">
            Pilih Paket Produksi Terbaik
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-3">
            Transparan, fleksibel, dan dapat disesuaikan dengan skala acara Anda.
          </p>

          {/* Package Badge */}
          <div className="mt-6 inline-flex items-center px-5 py-2 rounded-full bg-secondary text-white text-xs sm:text-sm font-bold shadow-md shadow-secondary/15">
            Paket Event
          </div>

          {/* Category Filter Pills (if multiple categories exist) */}
          {categories.length > 2 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-gradient-to-r from-primary to-amber-500 text-slate-950 shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-amber-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-20 text-slate-500 font-medium flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-secondary/20 border-t-secondary rounded-full animate-spin mb-4" />
            Memuat paket harga...
          </div>
        ) : activeItems.length === 0 ? (
          <div className="text-center py-20 bg-white border border-dashed border-slate-200 rounded-3xl text-slate-500 font-medium">
            Belum ada paket harga yang ditambahkan oleh Admin.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8 items-stretch">
            {activeItems.map((item, index) => {
              const isHighlighted = Boolean(item.ribbon) || (activeItems.length >= 3 && index === 1);
              const theme = CARD_THEMES[index % CARD_THEMES.length];

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className={`relative rounded-3xl flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1.5 ${
                    isHighlighted
                      ? 'bg-secondary text-white border-2 border-primary shadow-2xl shadow-secondary/30 lg:-translate-y-2'
                      : `bg-white text-foreground border ${theme.border} shadow-xl ${theme.shadow}`
                  }`}
                >
                  {item.ribbon && (
                    <span className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-gradient-to-r from-primary to-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-lg">
                      {item.ribbon}
                    </span>
                  )}

                  {/* Colored Card Header */}
                  <div
                    className={`px-6 sm:px-8 pt-7 pb-6 relative overflow-hidden ${
                      isHighlighted
                        ? 'bg-gradient-to-br from-secondary via-[#243252] to-slate-900 border-b border-white/10'
                        : `${theme.headerGrad} text-white`
                    }`}
                  >
                    <div className="absolute -right-8 -top-8 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
                    <span
                      className={`text-[11px] font-extrabold uppercase tracking-widest block ${
                        isHighlighted ? 'text-primary' : 'text-white/85'
                      }`}
                    >
                      {item.category || 'Paket Layanan'}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black mt-1 tracking-tight text-white">
                      {item.name}
                    </h2>
                    {item.subtitle && (
                      <p className="text-xs sm:text-sm mt-1.5 text-white/85 font-medium">
                        {item.subtitle}
                      </p>
                    )}
                  </div>

                  {item.image_url && (
                    <div className="px-6 sm:px-8 pt-5">
                      <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100 shadow-inner">
                        <img
                          loading="lazy"
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}

                  {/* Price Section */}
                  <div
                    className={`px-6 sm:px-8 py-6 border-b ${
                      isHighlighted
                        ? 'bg-white/[0.03] border-white/10'
                        : `${theme.priceBg} border-slate-100`
                    }`}
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-sm font-bold ${
                          isHighlighted ? 'text-primary' : theme.accentText
                        }`}
                      >
                        Rp
                      </span>
                      <span
                        className={`text-3xl sm:text-4xl font-black tracking-tight ${
                          isHighlighted ? 'text-white' : theme.accentText
                        }`}
                      >
                        {item.price || '-'}
                      </span>
                    </div>
                    <p
                      className={`text-xs font-medium mt-1 ${
                        isHighlighted ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      Per Event
                    </p>
                  </div>

                  {/* Features */}
                  <div className="px-6 sm:px-8 py-6 flex-1 flex flex-col">
                    <ul className="space-y-3 flex-1 mb-8">
                      {Array.isArray(item.features) &&
                        item.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm">
                            <CheckCircle2
                              className={`w-4 h-4 mt-0.5 shrink-0 ${
                                isHighlighted ? 'text-primary' : theme.checkText
                              }`}
                            />
                            <span
                              className={`leading-relaxed font-medium ${
                                isHighlighted ? 'text-slate-200' : 'text-slate-700'
                              }`}
                            >
                              {feature}
                            </span>
                          </li>
                        ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => handlePesan(item)}
                      className={`w-full py-3.5 px-5 rounded-xl font-extrabold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isHighlighted
                          ? 'bg-gradient-to-r from-primary to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-primary/25'
                          : theme.btn
                      }`}
                    >
                      <MessageCircle size={16} />
                      <span>Pesan Paket Ini</span>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Custom Quote Footer Banner */}
        <div className="mt-14 sm:mt-16 rounded-3xl bg-gradient-to-r from-secondary via-[#223050] to-secondary text-white border border-white/10 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-white">
              Butuh Paket Custom Sesuai Kebutuhan Event?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Diskusikan jumlah kamera, durasi acara, dan kebutuhan teknis lainnya bersama tim kami.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-primary to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs sm:text-sm transition-all shadow-lg shadow-primary/20 shrink-0"
          >
            <span>Konsultasi Custom</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    </div>
  );
}
