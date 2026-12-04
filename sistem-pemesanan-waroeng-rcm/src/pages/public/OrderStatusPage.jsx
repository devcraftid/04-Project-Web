import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, RefreshCw, CheckCircle2, Clock, Utensils } from 'lucide-react';
import { getOrderStatusByNumber } from '../../services/orderService';
import {
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_MAP,
  ORDER_TYPE_LABELS,
  PAYMENT_STATUS_MAP,
} from '../../utils/formatters';

export default function OrderStatusPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode =
    searchParams.get('kode') || localStorage.getItem('waroeng_rcm_last_order') || '';

  const [orderCode, setOrderCode] = useState(initialCode);
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchStatus = useCallback(async (code) => {
    if (!code?.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setSearched(true);
    try {
      const data = await getOrderStatusByNumber(code);
      setOrderData(data);
    } catch (err) {
      setErrorMsg('Gagal memeriksa status pesanan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      fetchStatus(initialCode);
    }
  }, [initialCode, fetchStatus]);

  // Pembaruan status otomatis setiap 5 detik selama pesanan masih berjalan
  useEffect(() => {
    if (!orderData?.order_number) return undefined;
    if (['completed', 'cancelled'].includes(orderData.order_status)) return undefined;

    const timer = setInterval(() => {
      fetchStatus(orderData.order_number);
    }, 5000);

    return () => clearInterval(timer);
  }, [orderData?.order_number, orderData?.order_status, fetchStatus]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!orderCode.trim()) return;
    setSearchParams({ kode: orderCode.trim() }, { replace: true });
    fetchStatus(orderCode.trim());
  };

  const orderStatusInfo = orderData
    ? ORDER_STATUS_MAP[orderData.order_status] || {
        label: orderData.order_status,
        color: 'bg-stone-100 text-stone-700',
      }
    : null;

  const paymentStatusInfo = orderData
    ? PAYMENT_STATUS_MAP[orderData.payment_status] || {
        label: orderData.payment_status,
        color: 'bg-stone-100 text-stone-700',
      }
    : null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
          Lacak Status Pesanan
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Masukkan kode pesanan Anda (contoh: RCM-20261130-XXXXXX)
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="Masukkan nomor pesanan RCM-..."
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-medium"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm transition-colors"
        >
          {loading ? 'Mencari...' : 'Cek Status'}
        </button>
      </form>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {errorMsg}
        </div>
      )}

      {searched && !loading && !orderData && !errorMsg && (
        <div className="bg-white rounded-2xl border border-orange-100 p-8 text-center space-y-2">
          <Clock className="w-10 h-10 text-stone-300 mx-auto" />
          <p className="font-bold text-stone-800">Pesanan tidak ditemukan</p>
          <p className="text-xs text-stone-500">
            Pastikan nomor pesanan yang Anda masukkan sudah benar.
          </p>
        </div>
      )}

      {orderData && (
        <div className="bg-white rounded-3xl border border-orange-100 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-orange-100 pb-4">
            <div>
              <span className="text-xs font-semibold text-stone-500 uppercase">
                Nomor Pesanan
              </span>
              <h2 className="text-xl font-extrabold text-stone-900">
                {orderData.order_number}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {formatDateTime(orderData.created_at)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => fetchStatus(orderData.order_number)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-orange-200 text-xs font-semibold text-orange-700 hover:bg-orange-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Perbarui
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-stone-500">Nama Pelanggan</p>
              <p className="font-bold text-stone-900">{orderData.customer_name}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Jenis Pesanan</p>
              <p className="font-bold text-stone-900">
                {ORDER_TYPE_LABELS[orderData.order_type] || orderData.order_type}
                {orderData.table_number ? ` — Meja ${orderData.table_number}` : ''}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500 mb-1">Status Pesanan</p>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${orderStatusInfo.color}`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {orderStatusInfo.label}
              </span>
            </div>
            <div>
              <p className="text-xs text-stone-500 mb-1">Status Pembayaran</p>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${paymentStatusInfo.color}`}
              >
                {paymentStatusInfo.label}
              </span>
              {orderData.preferred_payment_method === 'qris' &&
                orderData.payment_status === 'unpaid' && (
                  <p className="text-[11px] text-amber-700 font-medium mt-1">
                    Bukti transfer QRIS sudah dikirim (menunggu verifikasi kasir)
                  </p>
                )}
            </div>
          </div>

          <div className="border-t border-orange-100 pt-4">
            <h3 className="font-bold text-sm text-stone-900 mb-3 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-orange-600" />
              Rincian Menu
            </h3>
            <div className="divide-y divide-orange-50">
              {(orderData.items || []).map((item, idx) => (
                <div key={idx} className="py-2.5 flex justify-between text-sm">
                  <div>
                    <p className="font-semibold text-stone-800">
                      {item.product_name}{' '}
                      <span className="text-stone-500">x{item.quantity}</span>
                    </p>
                    {item.notes && (
                      <p className="text-xs text-stone-500 italic">Catatan: {item.notes}</p>
                    )}
                  </div>
                  <span className="font-semibold text-stone-900">
                    {formatRupiah(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-orange-100 mt-3 pt-3 flex justify-between items-center">
              <span className="font-bold text-stone-900">Total Tagihan</span>
              <span className="font-extrabold text-lg text-orange-700">
                {formatRupiah(orderData.total_amount)}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <Link
              to="/menu"
              className="text-sm font-semibold text-orange-700 hover:underline"
            >
              &larr; Pesan Menu Lainnya
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
