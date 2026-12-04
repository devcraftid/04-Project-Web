import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Navigation,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchActiveServices } from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import { useRealtimeTable } from '../../hooks/useRealtimeTable';
import {
  formatRupiah,
  formatDate,
  getTodayISO,
  buildWhatsAppDirectUrl,
  SERVICE_TYPE_MAP,
  groupServicesByName,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const QUICK_HOURS = [
  '09:00',
  '10:00',
  '11:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '19:00',
  '20:00',
];

export default function Booking() {
  const [searchParams] = useSearchParams();
  const { settings } = useSettings();

  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [bookingDate, setBookingDate] = useState(getTodayISO());
  const [startTime, setStartTime] = useState('10:00');
  const [serviceType, setServiceType] = useState('home_service');
  const [customerAddress, setCustomerAddress] = useState('');
  const [placeNote, setPlaceNote] = useState('');
  const [gpsCoords, setGpsCoords] = useState(null);
  const [locatingGps, setLocatingGps] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchActiveServices();
        if (!mounted) return;
        setServices(data);

        const preselected = searchParams.get('service');
        if (preselected && data.some((s) => s.id === preselected)) {
          setServiceId(preselected);
        } else if (data.length > 0) {
          setServiceId(data[0].id);
        }
      } catch (err) {
        toast.error('Gagal memuat daftar layanan.');
      } finally {
        if (mounted) setLoadingServices(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [searchParams]);

  useRealtimeTable('services', () => {
    fetchActiveServices()
      .then((data) => setServices(data))
      .catch(() => {});
  });

  const serviceGroups = useMemo(
    () => groupServicesByName(services),
    [services]
  );

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) || null,
    [services, serviceId]
  );

  const selectedGroup = useMemo(
    () =>
      serviceGroups.find((g) => g.variants.some((v) => v.id === serviceId)) ||
      serviceGroups[0] ||
      null,
    [serviceGroups, serviceId]
  );

  function handleSendToWhatsApp(e) {
    e.preventDefault();

    if (!customerName.trim()) {
      toast.error('Silakan isi nama lengkap Anda.');
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 9) {
      toast.error('Masukkan nomor WhatsApp yang aktif.');
      return;
    }
    if (!bookingDate || bookingDate < getTodayISO()) {
      toast.error('Silakan pilih tanggal hari ini atau tanggal mendatang.');
      return;
    }
    if (!startTime) {
      toast.error('Silakan pilih jam pelayanan.');
      return;
    }
    if (serviceType === 'home_service' && !customerAddress.trim()) {
      toast.error('Silakan isi alamat lengkap untuk layanan Home Service.');
      return;
    }

    const gpsUrl = gpsCoords
      ? `https://maps.google.com/?q=${gpsCoords.lat},${gpsCoords.lng}`
      : null;

    const lines = [
      `Halo ${settings.business_name}, saya ingin memesan layanan pijat:`,
      '',
      `Nama: ${customerName.trim()}`,
      `No. WhatsApp: ${customerPhone.trim()}`,
    ];

    if (selectedService) {
      lines.push(`Layanan: ${selectedService.name} (${selectedService.duration} Menit)`);
      lines.push(`Biaya: ${formatRupiah(selectedService.price)}`);
    }

    lines.push(`Tanggal: ${formatDate(bookingDate)}`);
    lines.push(`Jam: ${startTime} WIB`);
    lines.push(`Jenis Pelayanan: ${SERVICE_TYPE_MAP[serviceType]}`);

    if (serviceType === 'home_service') {
      lines.push(`Alamat: ${customerAddress.trim()}`);
      if (placeNote.trim()) {
        lines.push(`Patokan Tempat: ${placeNote.trim()}`);
      }
      if (gpsUrl) {
        lines.push(`Lokasi GPS: ${gpsUrl}`);
      }
    }

    if (notes.trim()) {
      lines.push(`Catatan: ${notes.trim()}`);
    }

    lines.push('');
    lines.push('Mohon konfirmasi ketersediaan jadwalnya. Terima kasih.');

    const waUrl = buildWhatsAppDirectUrl(
      settings.whatsapp_number,
      lines.join('\n')
    );

    toast.success('Mengarahkan ke WhatsApp...');
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  if (loadingServices) {
    return <LoadingSpinner fullScreen text="Menyiapkan formulir pemesanan..." />;
  }

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C52]">
            PEMESANAN PRAKTIS
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1F1D1A] mt-2 mb-3">
            Pesan Layanan via WhatsApp
          </h1>
          <p className="text-base text-[#5C554C]">
            Isi data singkat di bawah ini, lalu pesanan Anda akan langsung terkirim ke WhatsApp kami tanpa perlu login.
          </p>
        </div>

        <form
          onSubmit={handleSendToWhatsApp}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left: Form */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E6DDD0] p-6 sm:p-8 shadow-xl space-y-6">
            {/* 1. Data Diri */}
            <div>
              <h2 className="font-serif text-xl font-bold text-[#1F1D1A] mb-4">
                1. Data Pemesan
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1F1D1A] mb-1.5">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full px-4 py-3 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] text-[#1F1D1A] placeholder-[#8C8276] text-sm focus:outline-none focus:border-[#A67C52]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1F1D1A] mb-1.5">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="081234567890"
                    className="w-full px-4 py-3 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] text-[#1F1D1A] placeholder-[#8C8276] text-sm focus:outline-none focus:border-[#A67C52]"
                  />
                </div>
              </div>
            </div>

            {/* 2. Layanan & Durasi */}
            {serviceGroups.length > 0 && (
              <div className="pt-5 border-t border-[#E6DDD0] space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#1F1D1A]">
                  2. Pilih Layanan &amp; Durasi
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {serviceGroups.map((group) => {
                    const isGroupSelected = selectedGroup?.key === group.key;
                    const minPrice = group.variants[0]?.price || 0;
                    return (
                      <button
                        key={group.key}
                        type="button"
                        onClick={() => {
                          if (!isGroupSelected && group.variants[0]) {
                            setServiceId(group.variants[0].id);
                          }
                        }}
                        className={`text-left p-4 rounded-2xl border transition-all ${
                          isGroupSelected
                            ? 'border-[#A67C52] bg-[#A67C52]/10 ring-1 ring-[#A67C52]'
                            : 'border-[#E6DDD0] hover:border-[#A67C52]/50 bg-[#FAF7F2]'
                        }`}
                      >
                        <span className="font-serif font-semibold text-[#1F1D1A] text-base block">
                          {group.name}
                        </span>
                        <p className="text-xs text-[#A67C52] mt-1 font-medium">
                          Mulai {formatRupiah(minPrice)}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {selectedGroup && (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E6DDD0] space-y-2.5">
                    <p className="text-xs font-semibold text-[#1F1D1A]">
                      Pilih Durasi &amp; Tarif untuk {selectedGroup.name}:
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {selectedGroup.variants.map((v) => {
                        const active = v.id === serviceId;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setServiceId(v.id)}
                            className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all flex items-center gap-2 ${
                              active
                                ? 'bg-[#A67C52] border-[#A67C52] text-white'
                                : 'bg-white border-[#E6DDD0] text-[#1F1D1A] hover:border-[#A67C52]'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {v.duration} Menit — {formatRupiah(v.price)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. Tanggal & Jam */}
            <div className="pt-5 border-t border-[#E6DDD0] space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#1F1D1A]">
                3. Tanggal &amp; Perkiraan Jam
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1F1D1A] mb-1.5">
                    Tanggal Pijat *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#A67C52] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      required
                      min={getTodayISO()}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] text-[#1F1D1A] text-sm focus:outline-none focus:border-[#A67C52]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1F1D1A] mb-1.5">
                    Jam yang Diinginkan (09:00 – 21:00 WIB) *
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] text-[#1F1D1A] text-sm focus:outline-none focus:border-[#A67C52]"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs text-[#5C554C] mb-2">Pilihan Jam Cepat:</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_HOURS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setStartTime(t)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        startTime === t
                          ? 'bg-[#A67C52] border-[#A67C52] text-white'
                          : 'bg-[#FAF7F2] border-[#E6DDD0] text-[#1F1D1A] hover:border-[#A67C52]'
                      }`}
                    >
                      {t} WIB
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Jenis Pelayanan & GPS */}
            <div className="pt-5 border-t border-[#E6DDD0] space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#1F1D1A]">
                4. Lokasi Pelayanan
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setServiceType('home_service')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    serviceType === 'home_service'
                      ? 'border-[#A67C52] bg-[#A67C52]/10 ring-1 ring-[#A67C52]'
                      : 'border-[#E6DDD0] bg-[#FAF7F2]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#1F1D1A]">
                    Home Service (Panggilan ke Rumah)
                  </p>
                  <p className="text-xs text-[#5C554C] mt-1">
                    Area: {settings.service_area}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setServiceType('onsite')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    serviceType === 'onsite'
                      ? 'border-[#A67C52] bg-[#A67C52]/10 ring-1 ring-[#A67C52]'
                      : 'border-[#E6DDD0] bg-[#FAF7F2]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#1F1D1A]">
                    Datang ke Tempat
                  </p>
                  <p className="text-xs text-[#5C554C] mt-1">
                    {settings.address}
                  </p>
                </button>
              </div>

              {serviceType === 'home_service' && (
                <div className="space-y-4 bg-[#FAF7F2] p-4 sm:p-5 rounded-2xl border border-[#E6DDD0]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#1F1D1A]">
                        Lokasi &amp; GPS Home Service
                      </p>
                      <p className="text-[11px] text-[#5C554C]">
                        Nyalakan GPS agar terapis mudah menemukan lokasi Anda.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={locatingGps}
                      onClick={() => {
                        if (!navigator.geolocation) {
                          toast.error('Browser Anda tidak mendukung fitur GPS.');
                          return;
                        }
                        setLocatingGps(true);
                        navigator.geolocation.getCurrentPosition(
                          (pos) => {
                            setGpsCoords({
                              lat: Number(pos.coords.latitude.toFixed(6)),
                              lng: Number(pos.coords.longitude.toFixed(6)),
                            });
                            setLocatingGps(false);
                            toast.success('Titik GPS berhasil dideteksi!');
                          },
                          (err) => {
                            setLocatingGps(false);
                            toast.error(
                              err.code === 1
                                ? 'Izin lokasi ditolak. Aktifkan izin GPS pada browser Anda.'
                                : 'Gagal mendeteksi lokasi GPS.'
                            );
                          },
                          { enableHighAccuracy: true, timeout: 10000 }
                        );
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#A67C52] hover:bg-[#8C653E] text-white text-xs font-bold transition-colors shrink-0 disabled:opacity-50"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      {locatingGps
                        ? 'Mendeteksi GPS...'
                        : gpsCoords
                        ? 'Perbarui Titik GPS'
                        : 'Nyalakan & Ambil Lokasi GPS'}
                    </button>
                  </div>

                  {gpsCoords && (
                    <div className="rounded-xl overflow-hidden border border-[#A67C52]/40 bg-white">
                      <div className="px-3 py-2 bg-emerald-50 border-b border-emerald-700/40 flex items-center justify-between text-xs text-emerald-800">
                        <span className="font-medium">
                          Titik GPS Terdeteksi ({gpsCoords.lat}, {gpsCoords.lng})
                        </span>
                        <a
                          href={`https://maps.google.com/?q=${gpsCoords.lat},${gpsCoords.lng}`}
                          target="_blank"
                          rel="noreferrer"
                          className="underline font-medium"
                        >
                          Lihat Maps
                        </a>
                      </div>
                      <iframe
                        title="Lokasi GPS Pelanggan"
                        src={`https://maps.google.com/maps?q=${gpsCoords.lat},${gpsCoords.lng}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                        className="w-full h-44 border-0"
                        loading="lazy"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#1F1D1A] mb-1.5">
                      Alamat Lengkap Home Service *
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#A67C52] absolute left-3.5 top-3.5" />
                      <textarea
                        required
                        rows={3}
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder="Masukkan nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6DDD0] bg-white text-[#1F1D1A] placeholder-[#8C8276] text-sm focus:outline-none focus:border-[#A67C52]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1F1D1A] mb-1.5">
                      Keterangan Tempat / Patokan (Opsional)
                    </label>
                    <input
                      type="text"
                      value={placeNote}
                      onChange={(e) => setPlaceNote(e.target.value)}
                      placeholder="Contoh: Rumah pagar hitam sebelah masjid, masuk gang 20m..."
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E6DDD0] bg-white text-[#1F1D1A] placeholder-[#8C8276] text-sm focus:outline-none focus:border-[#A67C52]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-[#1F1D1A] mb-1.5">
                  Catatan Tambahan (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: fokus pada bagian punggung/bahu, tekanan sedang..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] text-[#1F1D1A] placeholder-[#8C8276] text-sm focus:outline-none focus:border-[#A67C52]"
                />
              </div>
            </div>
          </div>

          {/* Right: Summary & Direct WhatsApp Submit */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-[#A67C52]/30 p-6 sm:p-7 shadow-xl sticky top-28 space-y-5">
            <div className="flex items-center gap-2 pb-4 border-b border-[#E6DDD0]">
              <CheckCircle2 className="w-5 h-5 text-[#1F7A4C]" />
              <h2 className="font-serif text-xl font-bold text-[#1F1D1A]">
                Ringkasan Pesanan
              </h2>
            </div>

            <div className="space-y-3 text-sm">
              {selectedService && (
                <>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5C554C]">Layanan</span>
                    <span className="font-semibold text-[#1F1D1A] text-right">
                      {selectedService.name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5C554C]">Durasi</span>
                    <span className="font-semibold text-[#1F1D1A]">
                      {selectedService.duration} Menit
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-[#5C554C]">Tanggal</span>
                <span className="font-semibold text-[#1F1D1A] text-right">
                  {bookingDate ? formatDate(bookingDate) : '-'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5C554C]">Jam</span>
                <span className="font-semibold text-[#1F1D1A]">
                  {startTime ? `${startTime} WIB` : '-'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5C554C]">Pelayanan</span>
                <span className="font-semibold text-[#1F1D1A] text-right">
                  {SERVICE_TYPE_MAP[serviceType]}
                </span>
              </div>

              {selectedService && (
                <div className="pt-4 border-t border-[#E6DDD0] flex justify-between text-base font-bold">
                  <span className="text-[#1F1D1A]">Perkiraan Biaya</span>
                  <span className="text-[#A67C52]">
                    {formatRupiah(selectedService.price)}
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-xl bg-[#1F7A4C] hover:bg-[#18633D] text-white font-bold shadow-md transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Kirim Pesanan ke WhatsApp
            </button>

            <p className="text-xs text-center text-[#5C554C]">
              Pesan otomatis terisi &amp; langsung terkirim ke WhatsApp kami.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
