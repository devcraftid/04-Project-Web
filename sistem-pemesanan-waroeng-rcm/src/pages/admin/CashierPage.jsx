import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CreditCard, Printer, CheckCircle2, AlertCircle, Plus, ChefHat } from 'lucide-react';
import {
  getAdminOrders,
  processOrderPayment,
} from '../../services/orderService';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';
import {
  formatDateTime,
  formatRupiah,
  ORDER_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
} from '../../utils/formatters';
import ReceiptModal from '../../components/orders/ReceiptModal';
import PosOrderModal from '../../components/orders/PosOrderModal';
import KitchenTicketModal from '../../components/orders/KitchenTicketModal';

export default function CashierPage() {
  const [searchParams] = useSearchParams();
  const [unpaidOrders, setUnpaidOrders] = useState([]);
  const [paidOrders, setPaidOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState('tunai');
  const [amountPaid, setAmountPaid] = useState('');
  const [verifiedTransfer, setVerifiedTransfer] = useState(false);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [receiptData, setReceiptData] = useState(null);
  const [posOpen, setPosOpen] = useState(false);
  const [kitchenOrder, setKitchenOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const all = await getAdminOrders();
      const unpaid = all.filter(
        (o) => o.payment_status === 'unpaid' && o.order_status !== 'cancelled'
      );
      setUnpaidOrders(unpaid);
      setPaidOrders(all.filter((o) => o.payment_status === 'paid').slice(0, 10));

      const targetOrderId = searchParams.get('order');
      if (targetOrderId) {
        const found = unpaid.find((o) => o.id === targetOrderId);
        if (found) {
          setSelectedOrder(found);
          setPaymentMethod(found.preferred_payment_method === 'qris' ? 'qris' : 'tunai');
          setAmountPaid(String(found.total_amount));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useSupabaseRealtime(['orders', 'payments'], loadOrders);

  const handleSelectOrder = (order) => {
    setSelectedOrder(order);
    const preferred = order.preferred_payment_method === 'qris' ? 'qris' : 'tunai';
    setPaymentMethod(preferred);
    setAmountPaid(String(order.total_amount));
    setVerifiedTransfer(false);
    setError('');
  };

  const changeAmount = selectedOrder
    ? Math.max(0, Number(amountPaid || 0) - Number(selectedOrder.total_amount))
    : 0;

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setError('');

    const paidVal = Number(amountPaid);
    if (Number.isNaN(paidVal) || paidVal < Number(selectedOrder.total_amount)) {
      setError('Nominal uang diterima kurang dari total tagihan.');
      return;
    }

    if ((paymentMethod === 'transfer' || paymentMethod === 'qris') && !verifiedTransfer) {
      setError('Harap centang verifikasi dana masuk terlebih dahulu untuk Transfer / QRIS.');
      return;
    }

    setProcessing(true);
    try {
      const paymentResult = await processOrderPayment({
        orderId: selectedOrder.id,
        paymentMethod,
        amountPaid: paidVal,
      });

      setReceiptData({
        order: selectedOrder,
        payment: paymentResult,
      });
      setSelectedOrder(null);
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Gagal memproses pembayaran.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Kasir &amp; Transaksi</h1>
          <p className="text-sm text-stone-500">
            Proses pembayaran pesanan dan cetak struk transaksi
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPosOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 active:scale-95 text-white text-sm font-bold shadow-xs transition-all"
        >
          <Plus className="w-4 h-4" />
          Buat Pesanan Offline (POS)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 no-print">
        {/* Daftar Pesanan Belum Dibayar */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
            <h2 className="font-bold text-stone-900">
              Pesanan Belum Dibayar ({unpaidOrders.length})
            </h2>

            {loading ? (
              <p className="text-sm text-stone-500">Memuat pesanan...</p>
            ) : unpaidOrders.length === 0 ? (
              <p className="text-sm text-stone-500 py-4 text-center">
                Semua pesanan aktif sudah dibayar.
              </p>
            ) : (
              <div className="space-y-2.5">
                {unpaidOrders.map((order) => (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => handleSelectOrder(order)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      selectedOrder?.id === order.id
                        ? 'border-orange-600 bg-orange-50'
                        : 'border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-stone-900 text-sm">
                          {order.order_number} — {order.customer_name}
                        </p>
                        {order.preferred_payment_method === 'qris' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                            QRIS {order.payment_proof_url ? '(Ada Bukti)' : ''}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {ORDER_TYPE_LABELS[order.order_type]}
                        {order.tables?.table_number
                          ? ` • Meja ${order.tables.table_number}`
                          : ''}{' '}
                        • {formatDateTime(order.created_at)}
                      </p>
                    </div>
                    <span className="font-extrabold text-orange-700 text-sm shrink-0">
                      {formatRupiah(order.total_amount)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Riwayat Transaksi Lunas Terbaru */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
            <h2 className="font-bold text-stone-900">Transaksi Lunas Terbaru</h2>
            {paidOrders.length === 0 ? (
              <p className="text-sm text-stone-500">Belum ada transaksi lunas.</p>
            ) : (
              <div className="divide-y divide-stone-100">
                {paidOrders.map((order) => {
                  const payment = Array.isArray(order.payments)
                    ? order.payments[0]
                    : order.payments;
                  return (
                    <div
                      key={order.id}
                      className="py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-stone-900">
                          {order.order_number} ({order.customer_name})
                        </p>
                        <p className="text-xs text-stone-500">
                          {payment?.transaction_number || '-'} •{' '}
                          {PAYMENT_METHOD_LABELS[payment?.payment_method] || '-'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-700">
                          {formatRupiah(order.total_amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setKitchenOrder(order)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-xs font-semibold text-orange-800"
                          title="Cetak Tiket Dapur"
                        >
                          <ChefHat className="w-3.5 h-3.5" />
                          Dapur
                        </button>
                        {payment && (
                          <button
                            type="button"
                            onClick={() => setReceiptData({ order, payment })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-800"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Struk
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Panel Pembayaran Kasir */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs lg:sticky lg:top-20">
            <div className="flex items-center gap-2 font-extrabold text-lg text-stone-900 mb-4">
              <CreditCard className="w-5 h-5 text-orange-600" />
              Form Pembayaran
            </div>

            {!selectedOrder ? (
              <p className="text-sm text-stone-500 py-8 text-center">
                Pilih pesanan di sebelah kiri untuk memproses pembayaran.
              </p>
            ) : (
              <form onSubmit={handleProcessPayment} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-100 space-y-1 text-sm">
                  <p className="font-bold text-stone-900">{selectedOrder.order_number}</p>
                  <p className="text-xs text-stone-600">
                    Pelanggan: {selectedOrder.customer_name}
                  </p>
                  <div className="pt-2 border-t border-orange-100 space-y-1 text-xs">
                    {(selectedOrder.order_items || []).map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.product_name} x{item.quantity}
                        </span>
                        <span>{formatRupiah(item.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-orange-200 flex justify-between font-extrabold text-base text-orange-700">
                    <span>Total Tagihan</span>
                    <span>{formatRupiah(selectedOrder.total_amount)}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1.5">
                    Metode Pembayaran
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['tunai', 'transfer', 'qris'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(m);
                          if (m !== 'tunai') {
                            setAmountPaid(String(selectedOrder.total_amount));
                          }
                        }}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors ${
                          paymentMethod === m
                            ? 'bg-orange-600 text-white border-orange-600'
                            : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        {PAYMENT_METHOD_LABELS[m]}
                      </button>
                    ))}
                  </div>
                </div>

                {(paymentMethod === 'transfer' || paymentMethod === 'qris') && (
                  <div className="space-y-3">
                    {selectedOrder.payment_proof_url && (
                      <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
                        <p className="text-xs font-bold text-blue-900">
                          Bukti Transfer QRIS dari Pelanggan:
                        </p>
                        <a
                          href={selectedOrder.payment_proof_url}
                          target="_blank"
                          rel="noreferrer"
                          className="block"
                        >
                          <img
                            src={selectedOrder.payment_proof_url}
                            alt="Bukti Transfer QRIS"
                            className="w-full max-h-48 object-contain rounded-lg bg-white border border-blue-100"
                          />
                        </a>
                        <p className="text-[11px] text-blue-700">
                          Klik gambar untuk memperbesar di tab baru.
                        </p>
                      </div>
                    )}
                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={verifiedTransfer}
                        onChange={(e) => setVerifiedTransfer(e.target.checked)}
                        className="mt-0.5 accent-orange-600"
                      />
                      <span>
                        Saya sudah memverifikasi bukti transfer / QRIS masuk sesuai nominal tagihan.
                      </span>
                    </label>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Uang Diterima (Rp)
                  </label>
                  <input
                    type="number"
                    min={selectedOrder.total_amount}
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-bold"
                    required
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-stone-50 flex justify-between items-center text-sm">
                  <span className="font-semibold text-stone-600">Kembalian</span>
                  <span className="font-extrabold text-emerald-700 text-base">
                    {formatRupiah(changeAmount)}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setKitchenOrder(selectedOrder)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-800 font-bold text-sm"
                    title="Cetak Tiket Dapur"
                  >
                    <ChefHat className="w-4 h-4" />
                    Dapur
                  </button>
                  <button
                    type="submit"
                    disabled={processing}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-bold text-sm shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {processing ? 'Menyimpan...' : 'Bayar & Cetak Struk'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <ReceiptModal receipt={receiptData} onClose={() => setReceiptData(null)} />
      <KitchenTicketModal order={kitchenOrder} onClose={() => setKitchenOrder(null)} />
      <PosOrderModal
        open={posOpen}
        onClose={() => setPosOpen(false)}
        onCreated={async (newOrderId) => {
          const all = await getAdminOrders();
          const unpaid = all.filter(
            (o) => o.payment_status === 'unpaid' && o.order_status !== 'cancelled'
          );
          setUnpaidOrders(unpaid);
          setPaidOrders(all.filter((o) => o.payment_status === 'paid').slice(0, 10));
          const createdOrder = unpaid.find((o) => o.id === newOrderId);
          if (createdOrder) {
            handleSelectOrder(createdOrder);
          }
        }}
      />
    </div>
  );
}
