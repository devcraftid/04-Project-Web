export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr));
}

export const ORDER_STATUS_MAP = {
  pending: { label: 'Menunggu Konfirmasi', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  confirmed: { label: 'Dikonfirmasi', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  processing: { label: 'Diproses', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  ready: { label: 'Siap Disajikan / Diambil', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  completed: { label: 'Selesai', color: 'bg-stone-100 text-stone-700 border-stone-200' },
  cancelled: { label: 'Dibatalkan', color: 'bg-red-100 text-red-800 border-red-200' },
};

export const PAYMENT_STATUS_MAP = {
  unpaid: { label: 'Belum Dibayar', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  paid: { label: 'Lunas', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  refunded: { label: 'Dikembalikan', color: 'bg-stone-100 text-stone-700 border-stone-200' },
};

export const PAYMENT_METHOD_LABELS = {
  tunai: 'Tunai',
  transfer: 'Transfer Bank',
  qris: 'QRIS',
};

export const ORDER_TYPE_LABELS = {
  dine_in: 'Dine-in (Makan di Tempat)',
  takeaway: 'Takeaway (Bawa Pulang)',
};

export const STORE_INFO = {
  name: 'Waroeng RCM Kang Abuy',
  tagline: 'Cita Rasa Nusantara Autentik di Cisauk',
  address: 'Jl. Raya Cisauk, Kec. Cisauk, Kab. Tangerang, Banten 15341',
  phone: '0812-3456-7890',
  whatsappUrl: 'https://wa.me/6281234567890',
  hours: 'Setiap Hari, 10.00 – 22.00 WIB',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=Cisauk,+Tangerang,+Banten&output=embed',
};
