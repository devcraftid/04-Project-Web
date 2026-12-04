import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingBag,
  CreditCard,
  Utensils,
  Store,
  Package,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { getAdminOrders, getPaidTransactions } from '../../services/orderService';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';
import {
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_MAP,
  ORDER_TYPE_LABELS,
} from '../../utils/formatters';

export default function DashboardPage() {
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [ordersData, paymentsData] = await Promise.all([
        getAdminOrders(),
        getPaidTransactions(),
      ]);
      setOrders(ordersData);
      setPayments(paymentsData);
    } catch (err) {
      console.error('Gagal memuat dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useSupabaseRealtime(['orders', 'payments'], loadDashboard);

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);

    const paidToday = payments.filter((p) => (p.paid_at || '').startsWith(todayStr));
    const todayRevenue = paidToday.reduce(
      (sum, p) => sum + Number(p.orders?.total_amount ?? p.amount_paid ?? 0),
      0
    );

    const totalRevenue = payments.reduce(
      (sum, p) => sum + Number(p.orders?.total_amount ?? p.amount_paid ?? 0),
      0
    );

    const dineInCount = orders.filter((o) => o.order_type === 'dine_in').length;
    const takeawayCount = orders.filter((o) => o.order_type === 'takeaway').length;

    return {
      todayRevenue,
      totalOrders: orders.length,
      totalTransactions: payments.length,
      totalRevenue,
      dineInCount,
      takeawayCount,
    };
  }, [orders, payments]);

  // Grafik 7 hari terakhir
  const dailyChartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
      }).format(d);

      const total = payments
        .filter((p) => (p.paid_at || '').startsWith(iso))
        .reduce(
          (sum, p) => sum + Number(p.orders?.total_amount ?? p.amount_paid ?? 0),
          0
        );

      days.push({ name: label, pendapatan: total });
    }
    return days;
  }, [payments]);

  // Menu terlaris dari order_items (selain pesanan dibatalkan)
  const topProducts = useMemo(() => {
    const map = {};
    orders
      .filter((o) => o.order_status !== 'cancelled')
      .forEach((o) => {
        (o.order_items || []).forEach((item) => {
          if (!map[item.product_name]) {
            map[item.product_name] = { name: item.product_name, qty: 0, total: 0 };
          }
          map[item.product_name].qty += item.quantity;
          map[item.product_name].total += Number(item.subtotal);
        });
      });

    return Object.values(map)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [orders]);

  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 bg-stone-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-stone-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Dashboard Admin</h1>
        <p className="text-sm text-stone-500">
          Ringkasan penjualan dan aktivitas pesanan Waroeng RCM Kang Abuy
        </p>
      </div>

      {/* Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Penjualan Hari Ini"
          value={formatRupiah(stats.todayRevenue)}
          icon={TrendingUp}
          accent="bg-orange-100 text-orange-700"
        />
        <StatCard
          title="Total Pendapatan (Lunas)"
          value={formatRupiah(stats.totalRevenue)}
          icon={CreditCard}
          accent="bg-emerald-100 text-emerald-700"
        />
        <StatCard
          title="Jumlah Transaksi"
          value={`${stats.totalTransactions} Transaksi`}
          icon={ShoppingBag}
          accent="bg-blue-100 text-blue-700"
        />
        <StatCard
          title="Total Pesanan"
          value={`${stats.totalOrders} Pesanan`}
          icon={Package}
          accent="bg-amber-100 text-amber-800"
        />
        <StatCard
          title="Pesanan Dine-in"
          value={`${stats.dineInCount} Pesanan`}
          icon={Utensils}
          accent="bg-purple-100 text-purple-700"
        />
        <StatCard
          title="Pesanan Takeaway"
          value={`${stats.takeawayCount} Pesanan`}
          icon={Store}
          accent="bg-rose-100 text-rose-700"
        />
      </div>

      {/* Grafik & Menu Terlaris */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
          <h2 className="font-bold text-stone-900 mb-4">
            Grafik Penjualan Harian (7 Hari Terakhir)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}rb`}
                />
                <Tooltip formatter={(val) => formatRupiah(val)} />
                <Bar dataKey="pendapatan" fill="#ea580c" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
          <h2 className="font-bold text-stone-900 mb-4">Menu Terlaris</h2>
          {topProducts.length === 0 ? (
            <p className="text-sm text-stone-500">Belum ada data penjualan menu.</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-stone-50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-orange-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-stone-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-stone-500">{item.qty} porsi terjual</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-orange-700 shrink-0">
                    {formatRupiah(item.total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pesanan Terbaru */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-stone-900">Pesanan Terbaru</h2>
          <Link
            to="/admin/pesanan"
            className="text-xs font-semibold text-orange-700 hover:underline"
          >
            Lihat Semua &rarr;
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada pesanan masuk.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-2.5 pr-4">No. Pesanan</th>
                  <th className="py-2.5 pr-4">Pelanggan</th>
                  <th className="py-2.5 pr-4">Jenis</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recentOrders.map((order) => {
                  const st = ORDER_STATUS_MAP[order.order_status] || {
                    label: order.order_status,
                    color: 'bg-stone-100 text-stone-700',
                  };
                  return (
                    <tr key={order.id}>
                      <td className="py-3 pr-4 font-bold text-stone-900">
                        {order.order_number}
                      </td>
                      <td className="py-3 pr-4">{order.customer_name}</td>
                      <td className="py-3 pr-4 text-xs">
                        {ORDER_TYPE_LABELS[order.order_type]}
                        {order.tables?.table_number ? ` (Meja ${order.tables.table_number})` : ''}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-orange-700">
                        {formatRupiah(order.total_amount)}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${st.color}`}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-stone-500">
                        {formatDateTime(order.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, accent }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex items-center justify-between gap-4">
      <div>
        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
          {title}
        </p>
        <p className="text-xl font-extrabold text-stone-900 mt-1">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${accent}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}
