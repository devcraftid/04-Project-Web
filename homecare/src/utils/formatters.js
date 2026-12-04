export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTime(timeStr) {
  if (!timeStr) return '-';
  return timeStr.slice(0, 5);
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeWhatsAppNumber(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (!digits.startsWith('62') && digits.length > 0) {
    digits = '62' + digits;
  }
  return digits;
}

export function buildWhatsAppBookingUrl(whatsappNumber, booking) {
  const target = normalizeWhatsAppNumber(whatsappNumber);
  const serviceTypeLabel =
    SERVICE_TYPE_MAP[booking.service_type] || booking.service_type || '-';

  const lines = [
    'Halo, saya ingin mengonfirmasi pemesanan massage.',
    '',
    `Kode Booking: ${booking.booking_code}`,
    `Nama: ${booking.customer_name}`,
    `Layanan: ${booking.service_name}`,
    `Tanggal: ${formatDate(booking.booking_date)}`,
    `Jam: ${formatTime(booking.start_time)} WIB`,
    `Jenis Pelayanan: ${serviceTypeLabel}`,
  ];

  if (booking.customer_address) {
    lines.push(`Alamat: ${booking.customer_address}`);
  }
  if (booking.notes) {
    lines.push(`Catatan: ${booking.notes}`);
  }

  lines.push(`Total: ${formatRupiah(booking.total_price)}`);
  lines.push('');
  lines.push('Terima kasih.');

  return `https://wa.me/${target}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppAdminToCustomerUrl(booking, businessName = 'HOME CARE') {
  const target = normalizeWhatsAppNumber(booking.customer_phone);
  const serviceName = booking.services?.name || booking.service_name || 'Layanan Pijat';
  const statusLabel =
    BOOKING_STATUS_MAP[booking.booking_status]?.label || booking.booking_status;

  let intro = `Halo Kak ${booking.customer_name}, kami dari *${businessName}* ingin menginformasikan pesanan massage Anda:`;
  if (booking.booking_status === 'confirmed') {
    intro = `Halo Kak ${booking.customer_name}, pesanan massage Anda di *${businessName}* telah *DIKONFIRMASI*.`;
  } else if (booking.booking_status === 'completed') {
    intro = `Halo Kak ${booking.customer_name}, terima kasih telah menggunakan layanan *${businessName}*. Semoga tubuh semakin bugar dan sehat!`;
  } else if (booking.booking_status === 'rejected' || booking.booking_status === 'cancelled') {
    intro = `Halo Kak ${booking.customer_name}, mohon maaf pesanan massage Anda di *${businessName}* berstatus *${statusLabel}*.`;
  }

  const lines = [
    intro,
    '',
    `Kode Booking: ${booking.booking_code}`,
    `Layanan: ${serviceName}`,
    `Tanggal: ${formatDate(booking.booking_date)}`,
    `Jam: ${formatTime(booking.start_time)} WIB`,
    `Status: ${statusLabel}`,
    `Total: ${formatRupiah(booking.total_price)}`,
  ];

  return `https://wa.me/${target}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppDirectUrl(whatsappNumber, customText = '') {
  const target = normalizeWhatsAppNumber(whatsappNumber);
  if (!customText) return `https://wa.me/${target}`;
  return `https://wa.me/${target}?text=${encodeURIComponent(customText)}`;
}

export const BOOKING_STATUS_MAP = {
  pending: {
    label: 'Menunggu Konfirmasi',
    color: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  confirmed: {
    label: 'Dikonfirmasi',
    color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  in_progress: {
    label: 'Sedang Berlangsung',
    color: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  completed: {
    label: 'Selesai',
    color: 'bg-[#E8DCCB]/70 text-[#292722] border-[#B89B72]/40',
  },
  cancelled: {
    label: 'Dibatalkan',
    color: 'bg-stone-100 text-stone-600 border-stone-200',
  },
  rejected: {
    label: 'Ditolak',
    color: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

export const PAYMENT_STATUS_MAP = {
  unpaid: {
    label: 'Belum Dibayar',
    color: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  paid: {
    label: 'Lunas',
    color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  refunded: {
    label: 'Dikembalikan',
    color: 'bg-stone-100 text-stone-700 border-stone-200',
  },
};

export const SERVICE_TYPE_MAP = {
  onsite: 'Datang ke Tempat',
  home_service: 'Home Service (Panggilan)',
};

export const DAY_NAMES_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

/**
 * Group services with the same name into a single catalog entry with duration/price variants.
 */
export function groupServicesByName(services = []) {
  const map = new Map();

  services.forEach((srv) => {
    const key = (srv.name || '').trim().toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: srv.name,
        description: srv.description,
        image_url: srv.image_url,
        variants: [],
      });
    }
    const group = map.get(key);
    if (!group.image_url && srv.image_url) {
      group.image_url = srv.image_url;
    }
    if (!group.description && srv.description) {
      group.description = srv.description;
    }
    group.variants.push(srv);
  });

  return Array.from(map.values()).map((group) => ({
    ...group,
    variants: [...group.variants].sort((a, b) => a.duration - b.duration),
  }));
}
