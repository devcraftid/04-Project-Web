import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const DEFAULT_SHOWCASE = [
  {
    src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80',
    label: 'Multi-Camera Rig',
    tag: 'Live Cam',
  },
  {
    src: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&q=80',
    label: 'Broadcast Switcher',
    tag: 'Streaming',
  },
  {
    src: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&q=80',
    label: 'Cinema Documentation',
    tag: 'Event',
  },
];

const HeroSunlitStudio = ({ settings, photos = [] }) => {
  const heroBg =
    settings?.hero_image_url ||
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=80';

  const showcaseItems =
    photos.length >= 3
      ? photos.slice(0, 3)
      : [...photos, ...DEFAULT_SHOWCASE].slice(0, 3);

  const waHref = `https://wa.me/${(settings?.wa_number || '6287772486006').replace(/\D/g, '')}`;

  return (
    <section className="relative w-full min-h-[100vh] flex items-center bg-gradient-to-br from-[#faf6ee] via-[#f5efe2] to-[#eadfc8] dark:from-[#0b1120] dark:via-[#131c31] dark:to-[#0f172a] text-secondary dark:text-white overflow-hidden transition-colors duration-300">
      {/* Banner Background Image from site_settings */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-cover bg-center opacity-30 dark:opacity-35 scale-105 transition-opacity duration-300"
        style={{ backgroundImage: `url('${heroBg}')` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-gradient-to-r from-[#faf6ee]/95 via-[#f5efe2]/80 to-[#eadfc8]/70 dark:from-[#0b1120]/95 dark:via-[#131c31]/85 dark:to-[#0f172a]/75 pointer-events-none"
      />
      {/* Sunlit Wall Diagonal Light Beams */}
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-24 w-[70vw] h-[140vh] bg-gradient-to-br from-amber-200/40 via-amber-100/15 to-transparent dark:from-primary/15 dark:via-primary/5 -rotate-12 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 w-[45vw] h-[90vh] bg-gradient-to-bl from-white/50 via-transparent to-transparent dark:from-blue-500/10 pointer-events-none"
      />
      {/* Subtle Architectural Window Shadow Slats (Visible on both Mobile & Desktop) */}
      <div
        aria-hidden="true"
        className="absolute top-0 right-1/4 sm:right-1/3 w-14 sm:w-24 h-full bg-secondary/[0.04] dark:bg-white/[0.025] -skew-x-12 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 right-[12%] sm:right-[22%] w-8 sm:w-12 h-full bg-secondary/[0.03] dark:bg-white/[0.02] -skew-x-12 pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-28 sm:pt-32 pb-20 sm:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT: HERO COPY */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 text-left"
          >
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-secondary/5 dark:bg-white/10 border border-secondary/10 dark:border-white/15 mb-5">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-amber-800 dark:text-primary font-extrabold text-[11px] sm:text-xs uppercase tracking-widest">
                {settings?.hero_title || 'PRODUCTION SERVICES & BROADCAST'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl xl:text-6xl font-black text-secondary dark:text-white leading-[1.08] mb-5 sm:mb-6 tracking-tight uppercase">
              {settings?.hero_subtitle || 'MULTIMEDIA PRODUCTION'}
            </h1>

            <p className="text-slate-700 dark:text-slate-300 text-sm sm:text-base lg:text-lg leading-relaxed font-medium mb-8 max-w-xl">
              Layanan live multicam dan live streaming untuk seminar, webinar, konferensi, konser, peluncuran produk, hingga acara perusahaan dengan operator berpengalaman dan audio visual jernih.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 sm:gap-4 w-full sm:w-auto">
              <motion.div whileHover={{ y: -2, scale: 1.015 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/services"
                  className="group w-full sm:w-auto inline-flex items-center justify-center bg-secondary dark:bg-white/10 hover:bg-slate-800 dark:hover:bg-white/20 text-white border border-transparent dark:border-white/15 font-extrabold py-3.5 sm:py-4 px-6 sm:px-8 rounded-full text-sm shadow-xl shadow-secondary/20 transition-all tracking-wider text-center"
                >
                  <span>LIHAT LAYANAN</span>
                  <ArrowRight className="ml-2 w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
              <motion.a
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center bg-gradient-to-r from-primary to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold py-3.5 sm:py-4 px-6 sm:px-8 rounded-full text-sm shadow-lg shadow-primary/25 transition-all tracking-wider text-center"
              >
                KONSULTASI GRATIS
              </motion.a>
            </div>
          </motion.div>

          {/* RIGHT: SUNLIT WALL WITH SHADOW-CASTING ITEMS */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-5 sm:gap-4 items-end">
              {showcaseItems.map((item, idx) => {
                const staggerOffset =
                  idx === 1 ? 'sm:-translate-y-6' : idx === 2 ? 'sm:-translate-y-2' : '';

                return (
                  <motion.div
                    key={`${item.src}-${idx}`}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -6 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.5, delay: 0.1 * idx, ease: [0.16, 1, 0.3, 1] }}
                    className={`relative group ${staggerOffset}`}
                  >
                    {/* Angled Cast Shadow Across Sunlit Wall */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-2 -bottom-4 top-5 rounded-2xl bg-secondary/20 blur-md transform translate-x-3 translate-y-3 skew-x-3 transition-all duration-500 group-hover:translate-x-4 group-hover:translate-y-4 group-hover:bg-secondary/25 pointer-events-none"
                    />

                    {/* Foreground Card */}
                    <div className="relative rounded-2xl overflow-hidden bg-white p-2 border border-white shadow-sm transition-transform duration-500 group-hover:-translate-y-1.5">
                      <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-100">
                        <img
                          src={item.src}
                          alt={item.label || 'Creative Box Equipment'}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-secondary/85 via-transparent to-transparent" />
                        <div className="absolute bottom-3 inset-x-3 text-left">
                          {item.tag && (
                            <span className="inline-block px-2 py-0.5 rounded-full bg-primary text-slate-950 text-[9px] font-black uppercase tracking-wider mb-1">
                              {item.tag}
                            </span>
                          )}
                          <p className="text-white font-bold text-xs sm:text-sm leading-tight line-clamp-2">
                            {item.label || 'Production Gear'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSunlitStudio;
