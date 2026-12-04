import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';

// Public Pages
import Home from '../pages/public/Home';
import Services from '../pages/public/Services';
import ServiceDetail from '../pages/public/ServiceDetail';
import About from '../pages/public/About';
import Gallery from '../pages/public/Gallery';
import Testimonials from '../pages/public/Testimonials';
import Booking from '../pages/public/Booking';
import Contact from '../pages/public/Contact';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/layanan" element={<Services />} />
        <Route path="/layanan/:slug" element={<ServiceDetail />} />
        <Route path="/tentang" element={<About />} />
        <Route path="/galeri" element={<Gallery />} />
        <Route path="/testimoni" element={<Testimonials />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/kontak" element={<Contact />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
