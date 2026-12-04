import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { QRCodeCanvas } from 'qrcode.react';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  ShoppingBag,
  AlertCircle,
  Banknote,
  QrCode,
  Upload,
} from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { createCustomerOrder, uploadPaymentProof } from '../../services/orderService';
import { formatRupiah } from '../../utils/formatters';

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Nama lengkap minimal 2 karakter'),
  customerPhone: z
    .string()
    .min(9, 'Nomor WhatsApp tidak valid')
    .max(16, 'Nomor WhatsApp terlalu panjang')
    .regex(/^[0-9+-\s]+$/, 'Gunakan angka yang valid'),
  orderType: z.enum(['dine_in', 'takeaway']),
  paymentMethod: z.enum(['tunai', 'qris']),
  notes: z.string().optional(),
});

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, tableSession, subtotal, clearCart } = useCart();
  const [submitError, setSubmitError] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      orderType: tableSession ? 'dine_in' : 'takeaway',
      paymentMethod: 'tunai',
      notes: '',
    },
  });

  const selectedOrderType = watch('orderType');
  const selectedPaymentMethod = watch('paymentMethod');

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-bold text-stone-800">
          Keranjang Anda kosong. Tidak ada pesanan untuk di-checkout.
        </p>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F05A28] text-white text-sm font-semibold"
        >
          Pilih Menu
        </Link>
      </div>
    );
  }

  const handleProofChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSubmitError('Bukti transfer harus berupa file gambar (JPG/PNG).');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setSubmitError('Ukuran gambar bukti transfer maksimal 3 MB.');
      return;
    }
    setSubmitError('');
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (values) => {
    setSubmitError('');

    if (values.orderType === 'dine_in' && !tableSession?.qr_token) {
      setSubmitError(
        'Untuk pemesanan Dine-in, silakan scan QR Code yang tersedia di meja Anda terlebih dahulu.'
      );
      return;
    }

    if (values.paymentMethod === 'qris' && !proofFile) {
      setSubmitError('Harap unggah foto bukti transfer QRIS sebelum mengonfirmasi pesanan.');
      return;
    }

    try {
      let proofUrl = null;
      if (values.paymentMethod === 'qris' && proofFile) {
        proofUrl = await uploadPaymentProof(proofFile);
      }

      const result = await createCustomerOrder({
        customerName: values.customerName,
        customerPhone: values.customerPhone,
        orderType: values.orderType,
        qrToken: values.orderType === 'dine_in' ? tableSession.qr_token : null,
        notes: values.notes,
        items,
        paymentMethod: values.paymentMethod,
        paymentProofUrl: proofUrl,
      });

      localStorage.setItem('waroeng_rcm_last_order', result.order_number);
      clearCart();
      navigate(`/status-pesanan?kode=${encodeURIComponent(result.order_number)}`);
    } catch (err) {
      setSubmitError(err.message || 'Gagal mengirim pesanan. Silakan coba lagi.');
    }
  };

  const qrisPayload = `00020101021126570014ID.WAROENGRCM.QRIS0215WAROENG-RCM-ABUY5303360540${subtotal}5802ID5921WAROENG RCM KANG ABUY6009TANGERANG6304`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <Link
        to="/keranjang"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#F05A28] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Keranjang
      </Link>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] mb-6">
        Checkout Pesanan
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-xs space-y-5">
          {submitError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5 animate-fade-up">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1.5">
              Nama Pelanggan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('customerName')}
              placeholder="Masukkan nama Anda"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F05A28] text-sm"
            />
            {errors.customerName && (
              <p className="text-xs text-red-600 mt-1">{errors.customerName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1.5">
              Nomor WhatsApp <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              {...register('customerPhone')}
              placeholder="Contoh: 081234567890"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F05A28] text-sm"
            />
            {errors.customerPhone && (
              <p className="text-xs text-red-600 mt-1">{errors.customerPhone.message}</p>
            )}
          </div>

          {/* Jenis Pesanan */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Jenis Pesanan <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedOrderType === 'dine_in'
                    ? 'border-[#F05A28] bg-orange-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  value="dine_in"
                  {...register('orderType')}
                  className="mt-1 accent-[#F05A28]"
                />
                <div>
                  <p className="font-bold text-sm text-gray-900">Dine-in (Makan di Tempat)</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {tableSession
                      ? `Meja ${tableSession.table_number} terdeteksi`
                      : 'Wajib scan QR Code meja'}
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedOrderType === 'takeaway'
                    ? 'border-[#F05A28] bg-orange-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  value="takeaway"
                  {...register('orderType')}
                  className="mt-1 accent-[#F05A28]"
                />
                <div>
                  <p className="font-bold text-sm text-gray-900">Takeaway (Bawa Pulang)</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Diambil langsung di Waroeng RCM
                  </p>
                </div>
              </label>
            </div>
          </div>

          {selectedOrderType === 'dine_in' && tableSession && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-sm text-emerald-900 font-semibold">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              Nomor Meja: Meja {tableSession.table_number}
            </div>
          )}

          {/* Metode Pembayaran: Tunai vs QRIS */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Metode Pembayaran <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedPaymentMethod === 'tunai'
                    ? 'border-[#F05A28] bg-orange-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  value="tunai"
                  {...register('paymentMethod')}
                  className="mt-1 accent-[#F05A28]"
                />
                <div className="flex-1">
                  <p className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-[#F05A28]" />
                    Bayar Tunai di Kasir
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Bayar langsung saat pesanan siap atau selesai makan.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedPaymentMethod === 'qris'
                    ? 'border-[#F05A28] bg-orange-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  value="qris"
                  {...register('paymentMethod')}
                  className="mt-1 accent-[#F05A28]"
                />
                <div className="flex-1">
                  <p className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-[#F05A28]" />
                    Bayar QRIS (Bukti Transfer)
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Scan QRIS sekarang lalu unggah bukti transfer Anda.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Panel QRIS & Upload Bukti Transfer */}
          {selectedPaymentMethod === 'qris' && (
            <div className="p-5 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-4 animate-fade-up">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <div className="p-3 bg-white rounded-2xl border border-orange-100 shadow-xs shrink-0">
                  <QRCodeCanvas value={qrisPayload} size={150} level="M" includeMargin />
                </div>
                <div className="space-y-1.5 text-center sm:text-left">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F05A28] text-white text-[10px] font-bold uppercase tracking-wider">
                    QRIS Waroeng RCM Kang Abuy
                  </span>
                  <p className="text-sm font-bold text-gray-900">
                    Total yang harus dibayar:{' '}
                    <span className="text-[#F05A28] text-base">
                      {formatRupiah(subtotal)}
                    </span>
                  </p>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Scan kode QRIS di samping menggunakan GoPay, OVO, DANA, ShopeePay, atau Mobile Banking, lalu unggah screenshot bukti pembayaran di bawah ini.
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-orange-200/70 space-y-2">
                <label className="block text-xs font-bold uppercase text-gray-700">
                  Unggah Bukti Transfer QRIS <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-orange-300 hover:bg-orange-50 active:scale-95 text-xs font-bold text-[#F05A28] transition-all shadow-2xs">
                    <Upload className="w-4 h-4" />
                    {proofFile ? 'Ganti Bukti Transfer' : 'Pilih Foto Bukti Transfer'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofChange}
                      className="hidden"
                    />
                  </label>
                  {proofFile && (
                    <span className="text-xs font-semibold text-emerald-700">
                      ✓ {proofFile.name}
                    </span>
                  )}
                </div>

                {proofPreview && (
                  <div className="mt-2">
                    <img
                      src={proofPreview}
                      alt="Preview Bukti Transfer"
                      className="w-40 h-40 object-cover rounded-xl border border-orange-200 shadow-xs"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1.5">
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              rows={3}
              {...register('notes')}
              placeholder="Catatan umum untuk pesanan Anda..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F05A28] text-sm"
            />
          </div>
        </div>

        {/* Ringkasan */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 h-fit shadow-xs space-y-4">
          <div className="flex items-center gap-2 font-extrabold text-lg text-[#111827]">
            <ShoppingBag className="w-5 h-5 text-[#F05A28]" />
            Ringkasan Pesanan
          </div>

          <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto pr-1">
            {items.map((item, idx) => (
              <div
                key={`${item.product_id}-${idx}`}
                className="py-2.5 flex justify-between gap-2 text-sm"
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    {item.name} <span className="text-gray-500">x{item.quantity}</span>
                  </p>
                  {item.notes && (
                    <p className="text-xs text-gray-500 italic">{item.notes}</p>
                  )}
                </div>
                <span className="font-semibold text-gray-900 shrink-0">
                  {formatRupiah(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
            <span className="font-bold text-gray-900">Total Pembayaran</span>
            <span className="font-extrabold text-xl text-[#F05A28]">
              {formatRupiah(subtotal)}
            </span>
          </div>

          <p className="text-xs text-gray-500 leading-relaxed">
            {selectedPaymentMethod === 'qris'
              ? 'Bukti transfer QRIS Anda akan diverifikasi oleh kasir Waroeng RCM.'
              : 'Pembayaran tunai dilakukan langsung di kasir Waroeng RCM Kang Abuy.'}
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#F05A28] hover:bg-[#d94a1b] active:scale-95 disabled:bg-orange-300 text-white font-bold text-sm shadow-sm transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            {isSubmitting ? 'Mengirim Pesanan...' : 'Konfirmasi Pesanan'}
          </button>
        </div>
      </form>
    </div>
  );
}
