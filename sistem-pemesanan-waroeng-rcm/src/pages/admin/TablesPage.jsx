import { useCallback, useEffect, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Plus, Download, Printer, Trash2, Pencil, X, ExternalLink, CheckCircle2 } from 'lucide-react';
import {
  getTables,
  createTable,
  updateTable,
  deleteTable,
} from '../../services/tableService';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';

const TABLE_STATUS_LABELS = {
  available: { label: 'Tersedia', color: 'bg-emerald-100 text-emerald-800' },
  occupied: { label: 'Terisi', color: 'bg-amber-100 text-amber-800' },
  inactive: { label: 'Nonaktif', color: 'bg-stone-200 text-stone-600' },
};

export default function TablesPage() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [tableNumber, setTableNumber] = useState('');
  const [status, setStatus] = useState('available');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadTables = useCallback(async () => {
    try {
      const data = await getTables();
      setTables(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  useSupabaseRealtime(['tables'], loadTables);

  const getQrUrl = (table) =>
    `${window.location.origin}/menu?meja=${encodeURIComponent(table.qr_token)}`;

  const openCreate = () => {
    setEditing(null);
    setTableNumber('');
    setStatus('available');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (table) => {
    setEditing(table);
    setTableNumber(table.table_number);
    setStatus(table.status);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tableNumber.trim()) {
      setError('Nomor meja wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await updateTable(editing.id, {
          table_number: tableNumber.trim(),
          status,
        });
      } else {
        await createTable({ table_number: tableNumber, status });
      }
      setModalOpen(false);
      await loadTables();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan meja.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (table) => {
    if (!window.confirm(`Hapus Meja ${table.table_number}?`)) return;
    try {
      await deleteTable(table.id);
      await loadTables();
    } catch (err) {
      alert('Gagal menghapus meja: ' + err.message);
    }
  };

  const handleResetTable = async (table) => {
    try {
      await updateTable(table.id, { status: 'available' });
      await loadTables();
    } catch (err) {
      alert('Gagal mereset meja: ' + err.message);
    }
  };

  const handleQuickStatusChange = async (table, nextStatus) => {
    try {
      await updateTable(table.id, { status: nextStatus });
      await loadTables();
    } catch (err) {
      alert('Gagal mengubah status meja: ' + err.message);
    }
  };

  const counts = {
    all: tables.length,
    available: tables.filter((t) => t.status === 'available').length,
    occupied: tables.filter((t) => t.status === 'occupied').length,
    inactive: tables.filter((t) => t.status === 'inactive').length,
  };

  const filteredTables =
    statusFilter === 'all'
      ? tables
      : tables.filter((t) => t.status === statusFilter);

  const handleDownloadQr = (table) => {
    const canvas = document.getElementById(`qr-canvas-${table.id}`);
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `QR-Meja-${table.table_number}-Waroeng-RCM.png`;
    link.click();
  };

  const handlePrintAll = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Kelola Meja &amp; QR Code</h1>
          <p className="text-sm text-stone-500">
            Setiap meja memiliki QR Code unik yang tervalidasi di Supabase
          </p>
        </div>

        <div className="flex items-center gap-2">
          {tables.length > 0 && (
            <button
              type="button"
              onClick={handlePrintAll}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-sm font-semibold"
            >
              <Printer className="w-4 h-4" />
              Cetak Semua QR
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Tambah Meja
          </button>
        </div>
      </div>

      {/* Ringkasan & Filter Status Meja */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 no-print">
        {[
          { id: 'all', label: 'Semua Meja', count: counts.all, color: 'text-stone-900' },
          { id: 'available', label: 'Tersedia', count: counts.available, color: 'text-emerald-700' },
          { id: 'occupied', label: 'Terisi', count: counts.occupied, color: 'text-amber-700' },
          { id: 'inactive', label: 'Nonaktif', count: counts.inactive, color: 'text-stone-500' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setStatusFilter(item.id)}
            className={`text-left p-4 rounded-2xl border transition-all active:scale-98 ${
              statusFilter === item.id
                ? 'bg-orange-50 border-orange-500 shadow-xs'
                : 'bg-white border-stone-200 hover:bg-stone-50'
            }`}
          >
            <p className="text-xs font-semibold text-stone-500">{item.label}</p>
            <p className={`text-xl font-extrabold mt-0.5 ${item.color}`}>
              {item.count} Meja
            </p>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-stone-500">Memuat data meja...</div>
      ) : filteredTables.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
          {tables.length === 0
            ? 'Belum ada meja terdaftar. Tambahkan meja untuk membuat QR Code Dine-in.'
            : 'Tidak ada meja dengan status ini.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTables.map((table) => {
            const qrUrl = getQrUrl(table);
            const st = TABLE_STATUS_LABELS[table.status] || TABLE_STATUS_LABELS.available;

            return (
              <div
                key={table.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col items-center text-center space-y-4 break-inside-avoid"
              >
                <div className="w-full flex items-center justify-between">
                  <span className="font-extrabold text-lg text-stone-900">
                    Meja {table.table_number}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${st.color}`}>
                    {st.label}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-orange-100 shadow-xs">
                  <QRCodeCanvas
                    id={`qr-canvas-${table.id}`}
                    value={qrUrl}
                    size={180}
                    level="H"
                    includeMargin
                  />
                </div>

                <p className="text-[11px] font-semibold text-orange-700">
                  Scan untuk Pesan Menu — Waroeng RCM Kang Abuy
                </p>

                {/* Ubah Status Meja Langsung */}
                <div className="w-full no-print">
                  <label className="block text-[11px] font-bold uppercase text-stone-400 text-left mb-1">
                    Status Meja
                  </label>
                  <select
                    value={table.status}
                    onChange={(e) => handleQuickStatusChange(table, e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="available">Tersedia (Kosong)</option>
                    <option value="occupied">Terisi (Ada Tamu)</option>
                    <option value="inactive">Nonaktif</option>
                  </select>
                </div>

                <div className="w-full text-left bg-stone-50 rounded-xl p-2.5 text-[11px] text-stone-600 break-all no-print">
                  <span className="font-bold text-stone-700 block mb-0.5">URL QR Code:</span>
                  <a
                    href={qrUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-orange-700 hover:underline inline-flex items-center gap-1"
                  >
                    {qrUrl}
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>

                <div className="w-full flex flex-wrap gap-2 pt-1 no-print">
                  {table.status === 'occupied' && (
                    <button
                      type="button"
                      onClick={() => handleResetTable(table)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Done (Kosongkan Meja)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDownloadQr(table)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Unduh PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(table)}
                    className="p-2 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100"
                    title="Edit Meja"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(table)}
                    className="p-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100"
                    title="Hapus Meja"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-stone-900">
                {editing ? 'Edit Meja' : 'Tambah Meja Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Nomor / Nama Meja *
                </label>
                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Contoh: 01, 02, VIP-1"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Status Meja
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm bg-white"
                >
                  <option value="available">Tersedia</option>
                  <option value="occupied">Terisi</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-sm font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
