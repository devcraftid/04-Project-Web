import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MessageCircle, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const FaqSignedPane = ({ faqs = [], waNumber = '', logoUrl = '' }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const activeFaq = faqs[selectedIndex] || faqs[0];
  const cleanWa = waNumber ? waNumber.replace(/\D/g, '') : '';
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent('Halo Creative Box, saya ingin bertanya mengenai layanan multimedia & event.')}`
    : '/contact';

  return (
    <section className="py-16 sm:py-24 bg-background border-t border-slate-200/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <p className="text-amber-600 font-extrabold tracking-widest text-xs sm:text-sm uppercase mb-2">
            Pusat Informasi
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-secondary tracking-tight">
            Tanya Jawab Seputar Layanan
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-3">
            Pilih pertanyaan di sebelah kiri untuk membaca penjelasan resmi dari tim produksi kami.
          </p>
        </div>

        {faqs.length === 0 ? (
          <div className="text-center py-12 bg-white border border-dashed border-slate-200 rounded-3xl text-slate-500 font-medium">
            Belum ada FAQ yang ditambahkan.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT: QUESTION LIST */}
            <div className="lg:col-span-5 space-y-2.5">
              {faqs.map((faq, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={faq.id ?? index}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start gap-3.5 cursor-pointer group ${
                      isSelected
                        ? 'bg-secondary text-white border-secondary shadow-xl shadow-secondary/15'
                        : 'bg-white text-foreground border-slate-200/80 hover:border-primary/50 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`text-xs font-extrabold tabular-nums px-2 py-1 rounded-lg shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-primary text-slate-950'
                          : 'bg-slate-100 text-slate-500 group-hover:bg-amber-100 group-hover:text-amber-800'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 text-sm sm:text-base font-bold leading-snug">
                      {faq.question}
                    </span>
                    <ArrowRight
                      size={16}
                      className={`shrink-0 mt-1 transition-transform ${
                        isSelected
                          ? 'text-primary translate-x-0.5'
                          : 'text-slate-400 group-hover:text-secondary group-hover:translate-x-0.5'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* RIGHT: SIGNED ANSWER PANE */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {activeFaq && (
                  <motion.div
                    key={activeFaq.id ?? selectedIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-slate-200/80 shadow-xl shadow-slate-900/5"
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-bold mb-5">
                      <HelpCircle size={14} className="text-amber-600" />
                      <span>Pertanyaan #{String(selectedIndex + 1).padStart(2, '0')}</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-black text-secondary leading-snug mb-4">
                      {activeFaq.question}
                    </h3>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                      {activeFaq.answer}
                    </p>

                    {/* Signed Answer Footer */}
                    <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-16 h-16 rounded-2xl bg-[#f5f5f5] border border-slate-200 flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
                          <img
                            src={logoUrl || '/admin-logo.png'}
                            alt="Logo Creative Box"
                            className="w-full h-full object-contain scale-105"
                          />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-secondary">
                            Tim Produksi Creative Box
                          </p>
                          <p className="text-[11px] font-medium text-slate-500">
                            Jawaban Terverifikasi • Multimedia &amp; Event
                          </p>
                        </div>
                      </div>

                      {cleanWa ? (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-primary text-secondary font-bold text-xs transition-colors shrink-0"
                        >
                          <MessageCircle size={14} />
                          <span>Tanya Lebih Lanjut</span>
                        </a>
                      ) : (
                        <Link
                          to="/contact"
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-primary text-secondary font-bold text-xs transition-colors shrink-0"
                        >
                          <MessageCircle size={14} />
                          <span>Hubungi Kami</span>
                        </Link>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default FaqSignedPane;
