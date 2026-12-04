import { useCallback, useEffect, useState } from 'react';
import { ChefHat, Printer, RefreshCw, CheckCircle2 } from 'lucide-react';
import { getAdminOrders, updateOrderStatus } from '../../services/orderService';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';
import { formatDateTime, ORDER_STATUS_MAP } from '../../utils/formatters';
import KitchenTicketModal from '../../components/orders/KitchenTicketModal';

export default function KitchenPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [kitchenOrder, setKitchenOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      const data = await getAdminOrders();
      // Tampilkan pesanan aktif yang perlu diproses dapur (bukan completed/cancelled)
      setOrders(
        data.filter((o) => !['completed', 'cancelled'].includes(o.order_status))
      );
    } catch (err) {
      console.error('Gagal memuat antrean dapur:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useSupabaseRealtime(['orders'], loadOrders);

  const handleStatus = async (orderId, nextStatus) => {
    try {
      await updateOrderStatus(orderId, nextStatus);
      await loadOrders();
    } catch (err) {
      alert('Gagal mengubah status: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 flex items-center gap-2">
            <ChefHat className="w-6 h-6 text-orange-600" />
            Antrean &amp; Tiket Dapur
          </h1>
          <p className="text-sm text-stone-500">
            Cetak tiket pesanan untuk dapur dan pantau status masak secara real-time
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 active:scale-95 text-xs font-bold text-stone-700 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Segarkan
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-stone-500 no-print">
          Memuat antrean dapur...
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-2 no-print">
          <ChefHat className="w-10 h-10 text-stone-300 mx-auto" />
          <p className="font-bold text-stone-700 text-sm">
            Belum ada pesanan aktif untuk dapur saat ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 no-print">
          {orders.map((order) => {
            const st = ORDER_STATUS_MAP[order.order_status] || {
              label: order.order_status,
              color: 'bg-stone-100 text-stone-700',
            };

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-lg bg-stone-900 text-white text-xs font-extrabold uppercase mb-1">
                        {order.order_type === 'dine_in'
                          ? `Dine-in • Meja ${order.tables?.table_number || '-'}`
                          : 'Takeaway'}
                      </span>
                      <p className="font-bold text-sm text-stone-900">
                        {order.order_number}
                      </p>
                      <p className="text-xs text-stone-500">
                        {order.customer_name} • {formatDateTime(order.created_at)}
                      </p>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${st.color}`}
                    >
                      {st.label}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {(order.order_items || []).map((item, idx) => (
                      <div key={item.id || idx} className="text-sm">
                        <p className="font-bold text-stone-900">
                          <span className="text-orange-700 mr-1.5">{item.quantity}x</span>
                          {item.product_name}
                        </p>
                        {item.notes && (
                          <p className="text-xs text-stone-500 italic pl-6">
                            Catatan: {item.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {order.notes && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      <strong>Catatan Order:</strong> {order.notes}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-stone-100 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setKitchenOrder(order)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 active:scale-95 text-white text-xs font-bold transition-all"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Cetak Tiket Dapur
                  </button>

                  {order.order_status !== 'ready' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleStatus(
                          order.id,
                          order.order_status === 'processing' ? 'ready' : 'processing'
                        )
                      }
                      className="inline-flex items-center gap-1 py-2.5 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 text-xs font-bold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {order.order_status === 'processing' ? 'Siap Saji' : 'Proses'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <KitchenTicketModal
        order={kitchenOrder}
        onClose={() => setKitchenOrder(null)}
      />
    </div>
  );
}
