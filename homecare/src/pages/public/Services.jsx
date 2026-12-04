import { useEffect, useMemo, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { fetchActiveServices } from '../../services/api';
import { groupServicesByName } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { ServiceCatalogCard } from '../../components/public/ServiceCatalogCard';
import { useRealtimeTable } from '../../hooks/useRealtimeTable';

export default function Services() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load(silent = false) {
    try {
      const data = await fetchActiveServices();
      setServices(data);
    } catch (err) {
      if (!silent) setError(err.message || 'Gagal memuat layanan');
    } finally {
      if (!silent) setLoading(false);
    }
  }

  useEffect(() => {
    load(false);
  }, []);

  useRealtimeTable('services', () => {
    load(true);
  });

  const groupedServices = useMemo(() => {
    const groups = groupServicesByName(services);
    if (!search.trim()) return groups;
    const q = search.toLowerCase();
    return groups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        (g.description || '').toLowerCase().includes(q)
    );
  }, [services, search]);

  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C52]">
            PILIHAN PERAWATAN
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1F1D1A] mt-2 mb-4">
            Layanan &amp; Tarif Pijat
          </h1>
          <p className="text-[#5C554C]">
            Pilih terapi pijat dan durasi yang paling sesuai dengan kebutuhan tubuh Anda, lalu pesan langsung via WhatsApp.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-md mx-auto mb-12 relative">
          <Search className="w-4 h-4 text-[#5C554C] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari jenis layanan pijat..."
            className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-[#E6DDD0] text-[#1F1D1A] placeholder-[#8C8276] focus:outline-none focus:border-[#A67C52] text-sm"
          />
        </div>

        {loading ? (
          <LoadingSpinner text="Memuat daftar layanan..." />
        ) : error ? (
          <div className="text-center text-rose-400 text-sm py-10">{error}</div>
        ) : groupedServices.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="Layanan Tidak Ditemukan"
            description="Coba kata kunci lain atau hubungi kami langsung via WhatsApp."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {groupedServices.map((group, idx) => (
              <ServiceCatalogCard key={group.key} group={group} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
