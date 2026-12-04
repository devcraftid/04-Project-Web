import { Printer, X, UtensilsCrossed } from 'lucide-react';
import {
  formatDateTime,
  formatRupiah,
  PAYMENT_METHOD_LABELS,
  STORE_INFO,
} from '../../utils/formatters';

export default function ReceiptModal({ receipt, onClose }) {
  if (!receipt) return null;

  const { order, payment } = receipt;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between no-print border-b border-stone-100 pb-3">
          <h3 className="font-extrabold text-stone-900">Struk Pembayaran</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Area Cetak Struk */}
        <div id="printable-receipt" className="text-xs font-mono text-stone-900 space-y-3">
          <div className="text-center space-y-1 border-b border-dashed border-stone-400 pb-3">
            <img
              src="/images/logo.png"
              alt="Logo Waroeng RCM Kang Abuy"
              className="w-16 h-16 object-contain mx-auto"
            />
            <div className="font-bold text-sm">{STORE_INFO.name}</div>
            <p className="text-[11px] leading-tight">{STORE_INFO.address}</p>
            <p className="text-[11px]">WA: {STORE_INFO.phone}</p>
          </div>

          <div className="space-y-1 border-b border-dashed border-stone-400 pb-3">
            <div className="flex justify-between">
              <span>No. Transaksi</span>
              <span className="font-bold">{payment.transaction_number}</span>
            </div>
            <div className="flex justify-between">
              <span>No. Pesanan</span>
              <span>{order.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span>Tanggal</span>
              <span>{formatDateTime(payment.paid_at)}</span>
            </div>
            <div className="flex justify-between">
              <span>Pelanggan</span>
              <span>{order.customer_name}</span>
            </div>
            <div className="flex justify-between">
              <span>Jenis</span>
              <span>
                {order.order_type === 'dine_in'
                  ? `Dine-in (Meja ${order.tables?.table_number || '-'})`
                  : 'Takeaway'}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 border-b border-dashed border-stone-400 pb-3">
            {(order.order_items || []).map((item, idx) => (
              <div key={idx}>
                <div className="font-bold">{item.product_name}</div>
                <div className="flex justify-between text-[11px]">
                  <span>
                    {item.quantity} x {formatRupiah(item.price)}
                  </span>
                  <span>{formatRupiah(item.subtotal)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1 border-b border-dashed border-stone-400 pb-3">
            <div className="flex justify-between font-bold text-sm">
              <span>TOTAL</span>
              <span>{formatRupiah(order.total_amount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Metode</span>
              <span>{PAYMENT_METHOD_LABELS[payment.payment_method] || payment.payment_method}</span>
            </div>
            <div className="flex justify-between">
              <span>Uang Diterima</span>
              <span>{formatRupiah(payment.amount_paid)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Kembalian</span>
              <span>{formatRupiah(payment.change_amount)}</span>
            </div>
          </div>

          <div className="text-center pt-1 space-y-0.5 text-[11px]">
            <p className="font-bold">Terima Kasih Atas Kunjungan Anda!</p>
            <p>Selamat Menikmati Hidangan Kami</p>
          </div>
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
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
          >
            <Printer className="w-4 h-4" />
            Cetak Struk
          </button>
        </div>
      </div>
    </div>
  );
}
