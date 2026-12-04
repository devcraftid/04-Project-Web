import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  Lock,
  Unlock,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';
import {
  getOpenShift,
  getClosedShifts,
  openCashShift,
  getShiftMovements,
  addCashMovement,
  getLiveShiftSales,
  closeCashShift,
} from '../../services/cashDrawerService';
import { formatDateTime, formatRupiah } from '../../utils/formatters';

export default function CashDrawerPage() {
  const { user, profile } = useAuth();
  const [openShift, setOpenShift] = useState(null);
  const [closedShifts, setClosedShifts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [sales, setSales] = useState({ tunai: 0, qris: 0, transfer: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Buka Kasir
  const [openingCash, setOpeningCash] = useState('200000');
  const [openNotes, setOpenNotes] = useState('');
  const [opening, setOpening] = useState(false);

  // Form Kas Masuk / Keluar
  const [moveType, setMoveType] = useState('out');
  const [moveAmount, setMoveAmount] = useState('');
  const [moveDesc, setMoveDesc] = useState('');
  const [savingMove, setSavingMove] = useState(false);

  // Form Tutup Kasir
  const [actualCash, setActualCash] = useState('');
  const [closeNotes, setCloseNotes] = useState('');
  const [closing, setClosing] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [currentOpen, history] = await Promise.all([
        getOpenShift(),
        getClosedShifts(),
      ]);
      setOpenShift(currentOpen);
      setClosedShifts(history);

      if (currentOpen) {
        const [movs, liveSales] = await Promise.all([
          getShiftMovements(currentOpen.id),
          getLiveShiftSales(currentOpen.opened_at),
        ]);
        setMovements(movs);
        setSales(liveSales);
      } else {
        setMovements([]);
        setSales({ tunai: 0, qris: 0, transfer: 0 });
      }
    } catch (err) {
      console.error('Gagal memuat laci kas:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useSupabaseRealtime(['cash_shifts', 'cash_movements', 'payments'], loadAll);

  const cashInTotal = useMemo(
    () =>
      movements
        .filter((m) => m.movement_type === 'in')
        .reduce((s, m) => s + Number(m.amount), 0),
    [movements]
  );

  const cashOutTotal = useMemo(
    () =>
      movements
        .filter((m) => m.movement_type === 'out')
        .reduce((s, m) => s + Number(m.amount), 0),
    [movements]
  );

  const expectedCash = useMemo(() => {
    if (!openShift) return 0;
    return (
      Number(openShift.opening_cash) +
      sales.tunai +
      cashInTotal -
      cashOutTotal
    );
  }, [openShift, sales.tunai, cashInTotal, cashOutTotal]);

  const totalNonCash = sales.qris + sales.transfer;
  const totalOmzet = sales.tunai + totalNonCash;

  const previewDifference =
    actualCash !== '' ? Number(actualCash) - expectedCash : null;

  const handleOpenShift = async (e) => {
    e.preventDefault();
    setError('');
    setOpening(true);
    try {
      await openCashShift({
        openedBy: user.id,
        openedByName: profile?.full_name || 'Admin',
        openingCash: Number(openingCash || 0),
        notes: openNotes,
      });
      setOpenNotes('');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Gagal membuka laci kas.');
    } finally {
      setOpening(false);
    }
  };

  const handleAddMovement = async (e) => {
    e.preventDefault();
    if (!openShift) return;
    setError('');
    if (!moveAmount || Number(moveAmount) <= 0 || !moveDesc.trim()) {
      setError('Nominal dan keterangan kas wajib diisi.');
      return;
    }

    setSavingMove(true);
    try {
      await addCashMovement({
        shiftId: openShift.id,
        movementType: moveType,
        amount: Number(moveAmount),
        description: moveDesc,
        createdBy: user.id,
        createdByName: profile?.full_name || 'Admin',
      });
      setMoveAmount('');
      setMoveDesc('');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Gagal mencatat kas.');
    } finally {
      setSavingMove(false);
    }
  };

  const handleCloseShift = async (e) => {
    e.preventDefault();
    if (!openShift) return;
    setError('');
    if (actualCash === '' || Number(actualCash) < 0) {
      setError('Masukkan jumlah uang fisik di laci saat ini.');
      return;
    }
    if (
      !window.confirm(
        'Tutup shift kasir sekarang? Data tutup kasir akan dikunci dan dicatat ke Log Audit.'
      )
    ) {
      return;
    }

    setClosing(true);
    try {
      await closeCashShift({
        shiftId: openShift.id,
        actualCash: Number(actualCash),
        notes: closeNotes,
      });
      setActualCash('');
      setCloseNotes('');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Gagal menutup kasir.');
    } finally {
      setClosing(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-stone-500">Memuat Laci Kas...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900 flex items-center gap-2">
          <Wallet className="w-6 h-6 text-orange-600" />
          Laci Kas &amp; Tutup Kasir
        </h1>
        <p className="text-sm text-stone-500">
          Pantau keluar-masuk uang tunai laci (+ / -), rekap QRIS/Transfer, dan cek selisih tutup kasir
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!openShift ? (
        /* Form Buka Kasir */
        <form
          onSubmit={handleOpenShift}
          className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs max-w-lg space-y-4"
        >
          <div className="flex items-center gap-2.5 text-stone-900 font-extrabold text-lg">
            <Unlock className="w-5 h-5 text-emerald-600" />
            Buka Kasir (Mulai Shift)
          </div>
          <p className="text-xs text-stone-500">
            Masukkan jumlah modal uang tunai awal di laci sebelum mulai menerima transaksi.
          </p>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
              Modal Awal Laci (Rp)
            </label>
            <input
              type="number"
              min="0"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
              Catatan Buka Shift (Opsional)
            </label>
            <input
              type="text"
              value={openNotes}
              onChange={(e) => setOpenNotes(e.target.value)}
              placeholder="Contoh: Shift Pagi"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={opening}
            className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 active:scale-95 text-white font-bold text-sm transition-all"
          >
            {opening ? 'Membuka...' : 'Buka Laci Kas Sekarang'}
          </button>
        </form>
      ) : (
        /* Dashboard Shift Aktif */
        <div className="space-y-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-sm text-emerald-900">
            <div>
              <strong>Shift Kasir Aktif</strong> — Dibuka oleh{' '}
              <strong>{openShift.opened_by_name}</strong> pada{' '}
              {formatDateTime(openShift.opened_at)}
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
              OPEN
            </span>
          </div>

          {/* Kartu Ringkasan Laci Tunai vs Non-Tunai */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Box label="Modal Awal Laci" value={formatRupiah(openShift.opening_cash)} />
            <Box label="(+) Penjualan Tunai" value={formatRupiah(sales.tunai)} accent="text-emerald-700" />
            <Box
              label="(+) Masuk / (-) Keluar"
              value={`${formatRupiah(cashInTotal)} / -${formatRupiah(cashOutTotal)}`}
              accent="text-amber-700"
            />
            <Box
              label="Saldo Seharusnya di Laci"
              value={formatRupiah(expectedCash)}
              highlight
            />
            <Box
              label="Non-Tunai (QRIS/TF) | Omzet"
              value={`${formatRupiah(totalNonCash)} | ${formatRupiah(totalOmzet)}`}
              accent="text-blue-700"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Kas Masuk / Keluar Manual */}
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
              <h2 className="font-extrabold text-stone-900">
                Catat Kas Masuk (+) / Kas Keluar (-)
              </h2>

              <form onSubmit={handleAddMovement} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMoveType('out')}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border ${
                      moveType === 'out'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    Kas Keluar (-)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMoveType('in')}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border ${
                      moveType === 'in'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    <ArrowDownCircle className="w-4 h-4" />
                    Kas Masuk (+)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="number"
                    min="1"
                    value={moveAmount}
                    onChange={(e) => setMoveAmount(e.target.value)}
                    placeholder="Nominal (Rp)"
                    className="px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-bold"
                    required
                  />
                  <input
                    type="text"
                    value={moveDesc}
                    onChange={(e) => setMoveDesc(e.target.value)}
                    placeholder="Keterangan (mis. Beli gas/es)"
                    className="px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingMove}
                  className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold"
                >
                  {savingMove ? 'Menyimpan...' : 'Simpan Catatan Kas'}
                </button>
              </form>

              <div className="border-t border-stone-100 pt-3 space-y-2 max-h-56 overflow-y-auto">
                {movements.length === 0 ? (
                  <p className="text-xs text-stone-400 text-center py-3">
                    Belum ada kas masuk/keluar pada shift ini.
                  </p>
                ) : (
                  movements.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-stone-50"
                    >
                      <div>
                        <p className="font-bold text-stone-800">{m.description}</p>
                        <p className="text-[11px] text-stone-500">
                          {formatDateTime(m.created_at)} • {m.created_by_name}
                        </p>
                      </div>
                      <span
                        className={`font-extrabold ${
                          m.movement_type === 'in' ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {m.movement_type === 'in' ? '+' : '-'}
                        {formatRupiah(m.amount)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Tutup Kasir & Cek Selisih */}
            <form
              onSubmit={handleCloseShift}
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4 h-fit"
            >
              <div className="flex items-center gap-2 font-extrabold text-stone-900">
                <Lock className="w-5 h-5 text-orange-600" />
                Tutup Kasir &amp; Hitung Uang Fisik
              </div>

              <div className="p-3.5 rounded-xl bg-orange-50 border border-orange-100 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Saldo Tunai Seharusnya di Laci:</span>
                  <strong className="text-orange-800">{formatRupiah(expectedCash)}</strong>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Rekap QRIS ({formatRupiah(sales.qris)}) + Transfer ({formatRupiah(sales.transfer)}):</span>
                  <strong>{formatRupiah(totalNonCash)}</strong>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Total Uang Fisik di Laci (Rp) *
                </label>
                <input
                  type="number"
                  min="0"
                  value={actualCash}
                  onChange={(e) => setActualCash(e.target.value)}
                  placeholder="Hitung semua uang tunai di laci..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-extrabold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              {previewDifference !== null && (
                <div
                  className={`p-3.5 rounded-xl border text-sm font-extrabold flex items-center justify-between ${
                    previewDifference === 0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : previewDifference < 0
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : 'bg-blue-50 border-blue-200 text-blue-800'
                  }`}
                >
                  <span>Selisih Laci (+ / -):</span>
                  <span>
                    {previewDifference === 0
                      ? 'Rp 0 (Klop / Sesuai)'
                      : `${previewDifference > 0 ? '+' : '-'}${formatRupiah(
                          Math.abs(previewDifference)
                        )} (${previewDifference < 0 ? 'Kurang' : 'Lebih'})`}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Catatan Tutup Kasir (Opsional)
                </label>
                <input
                  type="text"
                  value={closeNotes}
                  onChange={(e) => setCloseNotes(e.target.value)}
                  placeholder="Keterangan jika ada selisih..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={closing}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 active:scale-95 text-white font-bold text-sm transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                {closing ? 'Menutup Kasir...' : 'Tutup Kasir & Simpan Laporan'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Riwayat Tutup Kasir */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-stone-100 font-extrabold text-stone-900">
          Riwayat Tutup Kasir (Rekonsiliasi)
        </div>
        {closedShifts.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Belum ada riwayat tutup kasir.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Waktu Tutup</th>
                  <th className="py-3 px-4">Kasir</th>
                  <th className="py-3 px-4">Modal</th>
                  <th className="py-3 px-4">Tunai (+)</th>
                  <th className="py-3 px-4">QRIS / TF</th>
                  <th className="py-3 px-4">Seharusnya</th>
                  <th className="py-3 px-4">Fisik Laci</th>
                  <th className="py-3 px-4">Selisih (+/-)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {closedShifts.map((s) => {
                  const diff = Number(s.difference || 0);
                  return (
                    <tr key={s.id}>
                      <td className="py-3 px-4 text-xs text-stone-600 whitespace-nowrap">
                        {formatDateTime(s.closed_at)}
                      </td>
                      <td className="py-3 px-4 font-semibold">{s.opened_by_name}</td>
                      <td className="py-3 px-4">{formatRupiah(s.opening_cash)}</td>
                      <td className="py-3 px-4 font-semibold text-emerald-700">
                        {formatRupiah(s.cash_sales)}
                      </td>
                      <td className="py-3 px-4 text-blue-700 font-semibold">
                        {formatRupiah(Number(s.qris_sales) + Number(s.transfer_sales))}
                      </td>
                      <td className="py-3 px-4 font-bold">{formatRupiah(s.expected_cash)}</td>
                      <td className="py-3 px-4 font-bold">{formatRupiah(s.actual_cash)}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                            diff === 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : diff < 0
                              ? 'bg-red-100 text-red-700'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {diff === 0
                            ? 'Klop (Rp 0)'
                            : `${diff > 0 ? '+' : '-'}${formatRupiah(Math.abs(diff))}`}
                        </span>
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

function Box({ label, value, highlight, accent }) {
  return (
    <div
      className={`rounded-2xl border p-4 shadow-xs ${
        highlight
          ? 'bg-orange-50 border-orange-300'
          : 'bg-white border-stone-200'
      }`}
    >
      <p className="text-[11px] font-bold uppercase text-stone-500">{label}</p>
      <p className={`text-base font-extrabold mt-1 ${accent || 'text-stone-900'}`}>
        {value}
      </p>
    </div>
  );
}
