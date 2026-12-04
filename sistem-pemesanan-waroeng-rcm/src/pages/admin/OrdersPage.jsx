import { useEffect, useState, useCallback } from 'react';
import { BellRing, Eye, X, RefreshCw, ChefHat } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getAdminOrders, updateOrderStatus } from '../../services/orderService';
import {
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_MAP,
  ORDER_TYPE_LABELS,
  PAYMENT_STATUS_MAP,
} from '../../utils/formatters';
import KitchenTicketModal from '../../components/orders/KitchenTicketModal';

const STATUS_ACTIONS = [
  { value: 'pending', label: 'Menunggu' },
  { value: 'confirmed', label: 'Dikonfirmasi' },
  { value: 'processing', label: 'Diproses' },
  { value: 'ready', label: 'Siap Disajikan / Diambil' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [kitchenOrder, setKitchenOrder] = useState(null);
  const [realtimeNotice, setRealtimeNotice] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const data = await getAdminOrders({ statusFilter });
      setOrders(data);
    } catch (err) {
      console.error('Gagal memuat pesanan:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    setLoading(true);
    loadOrders();
  }, [loadOrders]);

  // Langganan Supabase Realtime untuk pesanan baru & update
  useEffect(() => {
    const channel = supabase
      .channel('admin-orders-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setRealtimeNotice(true);
            setTimeout(() => setRealtimeNotice(false), 5000);
          }
          loadOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      await loadOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, order_status: newStatus }));
      }
    } catch (err) {
      alert('Gagal mengubah status pesanan: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Kelola Pesanan</h1>
          <p className="text-sm text-stone-500">
            Pantau dan proses pesanan Dine-in &amp; Takeaway secara real-time
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Segarkan
        </button>
      </div>

      {realtimeNotice && (
        <div className="p-4 rounded-2xl bg-orange-600 text-white flex items-center gap-3 shadow-md animate-pulse">
          <BellRing className="w-5 h-5 shrink-0" />
          <p className="text-sm font-bold">Pesanan baru baru saja masuk!</p>
        </div>
      )}

      {/* Filter Status */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-print">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap ${
            statusFilter === 'all'
              ? 'bg-orange-600 text-white'
              : 'bg-white border border-stone-200 text-stone-700'
          }`}
        >
          Semua
        </button>
        {STATUS_ACTIONS.map((st) => (
          <button
            key={st.value}
            type="button"
            onClick={() => setStatusFilter(st.value)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap ${
              statusFilter === st.value
                ? 'bg-orange-600 text-white'
                : 'bg-white border border-stone-200 text-stone-700'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      {/* Tabel Pesanan */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs no-print">
        {loading ? (
          <div className="p-8 text-center text-sm text-stone-500">Memuat pesanan...</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Tidak ada pesanan untuk filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">No. Pesanan</th>
                  <th className="py-3 px-4">Pelanggan</th>
                  <th className="py-3 px-4">Jenis / Meja</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Pembayaran</th>
                  <th className="py-3 px-4">Status Pesanan</th>
                  <th className="py-3 px-4 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((order) => {
                  const payInfo = PAYMENT_STATUS_MAP[order.payment_status] || {
                    label: order.payment_status,
                    color: 'bg-stone-100 text-stone-700',
                  };

                  return (
                    <tr key={order.id} className="hover:bg-stone-50/60">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-stone-900">{order.order_number}</p>
                        <p className="text-[11px] text-stone-500">
                          {formatDateTime(order.created_at)}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-stone-900">{order.customer_name}</p>
                        <p className="text-xs text-stone-500">{order.customer_phone}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-stone-700">
                        {order.order_type === 'dine_in'
                          ? `Dine-in (Meja ${order.tables?.table_number || '-'})`
                          : 'Takeaway'}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-orange-700">
                        {formatRupiah(order.total_amount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${payInfo.color}`}
                        >
                          {payInfo.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={order.order_status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          {STATUS_ACTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setKitchenOrder(order)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-800 text-xs font-semibold"
                          title="Cetak Tiket Dapur"
                        >
                          <ChefHat className="w-3.5 h-3.5" />
                          Dapur
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Rincian
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Detail Pesanan */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-stone-900">
                  {selectedOrder.order_number}
                </h2>
                <p className="text-xs text-stone-500">
                  {formatDateTime(selectedOrder.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm bg-stone-50 p-4 rounded-xl">
              <div>
                <p className="text-xs text-stone-500">Pelanggan</p>
                <p className="font-bold text-stone-900">{selectedOrder.customer_name}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">WhatsApp</p>
                <p className="font-bold text-stone-900">{selectedOrder.customer_phone}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Jenis Pesanan</p>
                <p className="font-semibold text-stone-800">
                  {ORDER_TYPE_LABELS[selectedOrder.order_type]}
                </p>
              </div>
              {selectedOrder.tables?.table_number && (
                <div>
                  <p className="text-xs text-stone-500">Nomor Meja</p>
                  <p className="font-bold text-orange-700">
                    Meja {selectedOrder.tables.table_number}
                  </p>
                </div>
              )}
              {selectedOrder.notes && (
                <div className="col-span-2">
                  <p className="text-xs text-stone-500">Catatan Umum</p>
                  <p className="text-stone-800 italic">{selectedOrder.notes}</p>
                </div>
              )}
              <div className="col-span-2">
                <p className="text-xs text-stone-500">Metode Pembayaran Pilihan</p>
                <p className="font-bold text-stone-900 uppercase">
                  {selectedOrder.preferred_payment_method || 'tunai'}
                </p>
                {selectedOrder.payment_proof_url && (
                  <a
                    href={selectedOrder.payment_proof_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block"
                  >
                    <img
                      src={selectedOrder.payment_proof_url}
                      alt="Bukti Transfer QRIS"
                      className="w-36 h-36 object-cover rounded-xl border border-stone-200"
                    />
                  </a>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase text-stone-500">Daftar Item</h3>
              <div className="divide-y divide-stone-100 border border-stone-100 rounded-xl px-4">
                {(selectedOrder.order_items || []).map((item) => (
                  <div key={item.id} className="py-2.5 flex justify-between text-sm">
                    <div>
                      <p className="font-semibold text-stone-900">
                        {item.product_name} x{item.quantity}
                      </p>
                      <p className="text-xs text-stone-500">
                        @{formatRupiah(item.price)}
                        {item.notes ? ` • ${item.notes}` : ''}
                      </p>
                    </div>
                    <span className="font-bold text-stone-900">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-stone-200">
              <span className="font-bold text-stone-900">Total Tagihan</span>
              <span className="font-extrabold text-xl text-orange-700">
                {formatRupiah(selectedOrder.total_amount)}
              </span>
            </div>

            <div className="flex justify-between items-center pt-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  ORDER_STATUS_MAP[selectedOrder.order_status]?.color || ''
                }`}
              >
                {ORDER_STATUS_MAP[selectedOrder.order_status]?.label ||
                  selectedOrder.order_status}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedOrder;
                    setSelectedOrder(null);
                    setKitchenOrder(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
                >
                  <ChefHat className="w-4 h-4" />
                  Cetak Tiket Dapur
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <KitchenTicketModal
        order={kitchenOrder}
        onClose={() => setKitchenOrder(null)}
      />
    </div>
  );
}
