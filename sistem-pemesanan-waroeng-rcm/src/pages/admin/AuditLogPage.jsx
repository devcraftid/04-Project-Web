import { useEffect, useState, useCallback } from 'react';
import { ShieldCheck, RefreshCw, Eye, X } from 'lucide-react';
import { getAuditLogs } from '../../services/auditService';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';
import { formatDateTime } from '../../utils/formatters';

const ACTION_BADGE = {
  INSERT: { label: 'Tambah', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  UPDATE: { label: 'Ubah', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  DELETE: { label: 'Hapus', color: 'bg-red-100 text-red-800 border-red-200' },
};

const TABLE_LABELS = {
  products: 'Menu / Produk',
  categories: 'Kategori',
  tables: 'Meja & QR',
  orders: 'Pesanan',
  payments: 'Pembayaran',
};

export default function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableFilter, setTableFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAuditLogs({ tableName: tableFilter, limit: 150 });
      setLogs(data);
    } catch (err) {
      console.error('Gagal memuat log audit:', err);
    } finally {
      setLoading(false);
    }
  }, [tableFilter]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useSupabaseRealtime(['audit_logs'], loadLogs);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-orange-600" />
            Log Audit Aktivitas
          </h1>
          <p className="text-sm text-stone-500">
            Catatan otomatis seluruh perubahan data (menu, kategori, meja, pesanan, dan transaksi)
          </p>
        </div>

        <button
          type="button"
          onClick={loadLogs}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 active:scale-95 text-xs font-bold text-stone-700 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Segarkan
        </button>
      </div>

      {/* Filter Modul */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setTableFilter('all')}
          className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
            tableFilter === 'all'
              ? 'bg-orange-600 text-white'
              : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
          }`}
        >
          Semua Modul
        </button>
        {Object.entries(TABLE_LABELS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTableFilter(key)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
              tableFilter === key
                ? 'bg-orange-600 text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tabel Log Audit */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-sm text-stone-500">Memuat log audit...</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Belum ada catatan audit pada modul ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4">Aktor</th>
                  <th className="py-3 px-4">Modul</th>
                  <th className="py-3 px-4">Aksi</th>
                  <th className="py-3 px-4">ID Data</th>
                  <th className="py-3 px-4 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {logs.map((log) => {
                  const badge = ACTION_BADGE[log.action] || {
                    label: log.action,
                    color: 'bg-stone-100 text-stone-700',
                  };
                  return (
                    <tr key={log.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-4 text-xs text-stone-600 whitespace-nowrap">
                        {formatDateTime(log.created_at)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-stone-900">
                        {log.actor_name}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-stone-700">
                        {TABLE_LABELS[log.table_name] || log.table_name}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.color}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-stone-500">
                        {log.record_id ? `${log.record_id.slice(0, 8)}...` : '-'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 active:scale-95 text-stone-800 text-xs font-semibold transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Perubahan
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

      {/* Modal Detail Perubahan */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto animate-pop">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-stone-900">
                  Detail Perubahan ({TABLE_LABELS[selectedLog.table_name] || selectedLog.table_name})
                </h2>
                <p className="text-xs text-stone-500">
                  Oleh: <strong>{selectedLog.actor_name}</strong> •{' '}
                  {formatDateTime(selectedLog.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-red-50/60 border border-red-100 rounded-xl p-3.5">
                <p className="font-bold text-red-800 mb-2 uppercase">Data Sebelum</p>
                <pre className="whitespace-pre-wrap break-all font-mono text-[11px] text-stone-800">
                  {selectedLog.old_data
                    ? JSON.stringify(selectedLog.old_data, null, 2)
                    : '(Tidak ada — data baru)'}
                </pre>
              </div>

              <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3.5">
                <p className="font-bold text-emerald-800 mb-2 uppercase">Data Sesudah</p>
                <pre className="whitespace-pre-wrap break-all font-mono text-[11px] text-stone-800">
                  {selectedLog.new_data
                    ? JSON.stringify(selectedLog.new_data, null, 2)
                    : '(Tidak ada — data dihapus)'}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
