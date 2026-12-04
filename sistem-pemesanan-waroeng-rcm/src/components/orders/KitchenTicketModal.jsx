import { Printer, X, ChefHat } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

export default function KitchenTicketModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl space-y-4 animate-pop">
        <div className="flex items-center justify-between no-print border-b border-stone-100 pb-3">
          <h3 className="font-extrabold text-stone-900 flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-orange-600" />
            Tiket Pesanan Dapur
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Area Cetak Dapur */}
        <div id="printable-kitchen-ticket" className="font-mono text-stone-900 space-y-3 text-xs">
          <div className="text-center border-b-2 border-dashed border-stone-800 pb-3 space-y-1">
            <p className="text-base font-black tracking-wider uppercase">
              *** TIKET DAPUR ***
            </p>
            <p className="font-bold text-sm">Waroeng RCM Kang Abuy</p>
            <div className="inline-block mt-1 px-3 py-1 border-2 border-stone-900 font-black text-sm uppercase">
              {order.order_type === 'dine_in'
                ? `DINE-IN • MEJA ${order.tables?.table_number || '-'}`
                : 'TAKEAWAY'}
            </div>
          </div>

          <div className="space-y-1 border-b border-dashed border-stone-400 pb-2.5">
            <div className="flex justify-between">
              <span>No. Order:</span>
              <span className="font-bold">{order.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span>Waktu:</span>
              <span>{formatDateTime(order.created_at)}</span>
            </div>
            <div className="flex justify-between">
              <span>Pelanggan:</span>
              <span className="font-bold">{order.customer_name}</span>
            </div>
          </div>

          <div className="space-y-2.5 border-b-2 border-dashed border-stone-800 pb-3">
            {(order.order_items || []).map((item, idx) => (
              <div key={item.id || idx} className="space-y-0.5">
                <div className="flex items-start gap-2 text-sm font-black">
                  <span className="shrink-0">[{item.quantity}x]</span>
                  <span className="flex-1">{item.product_name}</span>
                </div>
                {item.notes && (
                  <p className="pl-7 text-xs font-bold italic">
                    * Catatan: {item.notes}
                  </p>
                )}
              </div>
            ))}
          </div>

          {order.notes && (
            <div className="p-2 border border-stone-800 rounded text-xs">
              <span className="font-bold uppercase block">Catatan Pesanan:</span>
              <span>{order.notes}</span>
            </div>
          )}

          <p className="text-center text-[11px] pt-1">
            --- Harap segera diproses ---
          </p>
        </div>

        <div className="flex gap-2 pt-2 no-print">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-50"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 active:scale-95 text-white text-xs font-bold transition-all"
          >
            <Printer className="w-4 h-4" />
            Cetak Dapur
          </button>
        </div>
      </div>
    </div>
  );
}
