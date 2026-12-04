import { useEffect, useMemo, useState } from 'react';
import { FileDown, Printer, FileSpreadsheet } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { getPaidTransactions } from '../../services/orderService';
import {
  formatDateTime,
  formatRupiah,
  PAYMENT_METHOD_LABELS,
  STORE_INFO,
} from '../../utils/formatters';

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function getDaysAgoIso(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export default function ReportsPage() {
  const [period, setPeriod] = useState('monthly');
  const [startDate, setStartDate] = useState(getDaysAgoIso(30));
  const [endDate, setEndDate] = useState(getTodayIso());
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const handlePeriodChange = (p) => {
    setPeriod(p);
    const today = getTodayIso();
    if (p === 'daily') {
      setStartDate(today);
      setEndDate(today);
    } else if (p === 'weekly') {
      setStartDate(getDaysAgoIso(7));
      setEndDate(today);
    } else if (p === 'monthly') {
      setStartDate(getDaysAgoIso(30));
      setEndDate(today);
    }
  };

  useEffect(() => {
    let active = true;
    async function loadReports() {
      setLoading(true);
      try {
        const data = await getPaidTransactions({ startDate, endDate });
        if (active) setTransactions(data);
      } catch (err) {
        console.error('Gagal memuat laporan:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadReports();
    return () => {
      active = false;
    };
  }, [startDate, endDate]);

  const summary = useMemo(() => {
    let totalRevenue = 0;
    let totalItemsSold = 0;
    let dineInCount = 0;
    let takeawayCount = 0;
    const productMap = {};

    transactions.forEach((tx) => {
      const order = tx.orders;
      if (!order) return;
      totalRevenue += Number(order.total_amount || 0);
      if (order.order_type === 'dine_in') dineInCount += 1;
      if (order.order_type === 'takeaway') takeawayCount += 1;

      (order.order_items || []).forEach((item) => {
        totalItemsSold += item.quantity;
        if (!productMap[item.product_name]) {
          productMap[item.product_name] = { name: item.product_name, qty: 0, total: 0 };
        }
        productMap[item.product_name].qty += item.quantity;
        productMap[item.product_name].total += Number(item.subtotal);
      });
    });

    const topProducts = Object.values(productMap)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      totalRevenue,
      totalTransactions: transactions.length,
      totalItemsSold,
      dineInCount,
      takeawayCount,
      topProducts,
    };
  }, [transactions]);

  const handleExportPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text(`Laporan Penjualan - ${STORE_INFO.name}`, 14, 16);
    doc.setFontSize(10);
    doc.text(`Periode: ${startDate} s/d ${endDate}`, 14, 23);
    doc.text(
      `Total Pendapatan: ${formatRupiah(summary.totalRevenue)} | Transaksi: ${summary.totalTransactions}`,
      14,
      29
    );

    autoTable(doc, {
      startY: 35,
      head: [['No. Transaksi', 'Tanggal', 'Pelanggan', 'Jenis', 'Metode', 'Total']],
      body: transactions.map((tx) => [
        tx.transaction_number,
        formatDateTime(tx.paid_at),
        tx.orders?.customer_name || '-',
        tx.orders?.order_type === 'dine_in' ? 'Dine-in' : 'Takeaway',
        PAYMENT_METHOD_LABELS[tx.payment_method] || tx.payment_method,
        formatRupiah(tx.orders?.total_amount || 0),
      ]),
    });

    doc.save(`Laporan-Penjualan-Waroeng-RCM-${startDate}-${endDate}.pdf`);
  };

  const handleExportExcel = () => {
    const rows = transactions.map((tx) => ({
      'No Transaksi': tx.transaction_number,
      'No Pesanan': tx.orders?.order_number || '-',
      'Tanggal Bayar': formatDateTime(tx.paid_at),
      Pelanggan: tx.orders?.customer_name || '-',
      'Jenis Pesanan':
        tx.orders?.order_type === 'dine_in' ? 'Dine-in' : 'Takeaway',
      'Metode Pembayaran':
        PAYMENT_METHOD_LABELS[tx.payment_method] || tx.payment_method,
      Total: Number(tx.orders?.total_amount || 0),
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
      { wch: 24 }, // No Transaksi
      { wch: 24 }, // No Pesanan
      { wch: 22 }, // Tanggal Bayar
      { wch: 22 }, // Pelanggan
      { wch: 16 }, // Jenis Pesanan
      { wch: 20 }, // Metode Pembayaran
      { wch: 15 }, // Total
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Penjualan');
    XLSX.writeFile(
      workbook,
      `Laporan-Penjualan-Waroeng-RCM-${startDate}-${endDate}.xlsx`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Laporan Penjualan</h1>
          <p className="text-sm text-stone-500">
            Hanya menghitung transaksi yang sudah berstatus lunas
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700"
          >
            <Printer className="w-4 h-4" />
            Cetak
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-800"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Ekspor Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
          >
            <FileDown className="w-4 h-4" />
            Ekspor PDF
          </button>
        </div>
      </div>

      {/* Filter Periode */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-end gap-4 no-print">
        <div className="flex gap-2">
          {[
            { id: 'daily', label: 'Hari Ini' },
            { id: 'weekly', label: '7 Hari' },
            { id: 'monthly', label: '30 Hari' },
            { id: 'custom', label: 'Kustom' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePeriodChange(p.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                period === p.id
                  ? 'bg-orange-600 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div>
            <label className="block font-semibold text-stone-500 mb-1">Dari Tanggal</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setPeriod('custom');
                setStartDate(e.target.value);
              }}
              className="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-500 mb-1">Sampai Tanggal</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setPeriod('custom');
                setEndDate(e.target.value);
              }}
              className="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold"
            />
          </div>
        </div>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <SummaryCard label="Total Pendapatan" value={formatRupiah(summary.totalRevenue)} highlight />
        <SummaryCard label="Jumlah Transaksi" value={summary.totalTransactions} />
        <SummaryCard label="Produk Terjual" value={`${summary.totalItemsSold} porsi`} />
        <SummaryCard label="Rekap Dine-in" value={`${summary.dineInCount} trx`} />
        <SummaryCard label="Rekap Takeaway" value={`${summary.takeawayCount} trx`} />
      </div>

      {/* Riwayat Transaksi */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-stone-100 font-bold text-stone-900">
          Riwayat Transaksi ({startDate} s/d {endDate})
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-stone-500">Memuat laporan...</div>
        ) : transactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Tidak ada transaksi lunas pada periode ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">No. Transaksi</th>
                  <th className="py-3 px-4">Waktu Bayar</th>
                  <th className="py-3 px-4">Pelanggan</th>
                  <th className="py-3 px-4">Jenis</th>
                  <th className="py-3 px-4">Metode</th>
                  <th className="py-3 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 px-4 font-bold text-stone-900">
                      {tx.transaction_number}
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-600">
                      {formatDateTime(tx.paid_at)}
                    </td>
                    <td className="py-3 px-4">{tx.orders?.customer_name || '-'}</td>
                    <td className="py-3 px-4 text-xs">
                      {tx.orders?.order_type === 'dine_in' ? 'Dine-in' : 'Takeaway'}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      {PAYMENT_METHOD_LABELS[tx.payment_method] || tx.payment_method}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-orange-700">
                      {formatRupiah(tx.orders?.total_amount || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, highlight }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
      <p className="text-xs font-semibold text-stone-500">{label}</p>
      <p
        className={`text-lg font-extrabold mt-1 ${
          highlight ? 'text-orange-700' : 'text-stone-900'
        }`}
      >
        {value}
      </p>
    </div>
  );
}
