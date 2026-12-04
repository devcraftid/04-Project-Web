import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { Navbar } from '../components/public/Navbar';
import { Footer } from '../components/public/Footer';
import { useSettings } from '../hooks/useSettings';
import { buildWhatsAppDirectUrl } from '../utils/formatters';

export function PublicLayout() {
  const location = useLocation();
  const { settings } = useSettings();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F1D1A]">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />

      {/* Floating WhatsApp Button */}
      <a
        href={buildWhatsAppDirectUrl(
          settings.whatsapp_number,
          `Halo ${settings.business_name}, saya ingin bertanya mengenai layanan pijat.`
        )}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat via WhatsApp"
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#1F7A4C] hover:bg-[#18633D] text-white shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center transition-all duration-300"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}
