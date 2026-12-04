import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Trash2,
  User,
  Phone,
  Plus,
  AlertCircle,
  Pencil,
  X,
  Save,
} from 'lucide-react';

const TIME_SLOTS = [
  '08:00',
  '09:30',
  '11:00',
  '13:00',
  '14:30',
  '16:00',
  '18:00',
  '19:30',
  '21:00',
];

const STATUS_OPTIONS = [
  { value: 'confirmed', label: 'Dikonfirmasi', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { value: 'pending', label: 'Menunggu', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  { value: 'completed', label: 'Selesai', badge: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'cancelled', label: 'Dibatalkan', badge: 'bg-rose-100 text-rose-800 border-rose-200' },
];

const getTodayISO = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().split('T')[0];
};

const getNextDays = (count = 7) => {
  const days = [];
  const base = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60000);
    const iso = local.toISOString().split('T')[0];
    days.push({
      iso,
      dayName: d.toLocaleDateString('id-ID', { weekday: 'short' }),
      dayNum: d.getDate(),
      monthName: d.toLocaleDateString('id-ID', { month: 'short' }),
    });
  }
  return days;
};

const EMPTY_FORM = {
  client_name: '',
  phone: '',
  service_type: '',
  notes: '',
  status: 'confirmed',
};

export default function AdminScheduling() {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookings, setBookings] = useState([]);
  const [serviceOptions, setServiceOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const upcomingDays = getNextDays(7);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    setDbError('');
    try {
      const [{ data: bookingsData, error: bookingsError }, { data: servicesData }] =
        await Promise.all([
          supabase
            .from('bookings')
            .select('*')
            .order('booking_date', { ascending: true })
            .order('time_slot', { ascending: true }),
          supabase
            .from('services')
            .select('id, title')
            .order('order_index', { ascending: true }),
        ]);

      if (bookingsError) throw bookingsError;
      setBookings(bookingsData || []);
      if (servicesData) {
        setServiceOptions(servicesData.map((s) => s.title).filter(Boolean));
      }
    } catch (err) {
      console.error('Error loading bookings:', err);
      setDbError(
        'Tabel "bookings" belum tersedia di Supabase. Jalankan file supabase/schema.sql di SQL Editor Supabase.'
      );
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const bookingsOnSelectedDate = bookings.filter((b) => b.booking_date === selectedDate);
  const bookedSlotMap = new Map(bookingsOnSelectedDate.map((b) => [b.time_slot, b]));

  const resetForm = () => {
    setEditingId(null);
    setSelectedSlot('');
    setForm(EMPTY_FORM);
  };

  const handleStartEdit = (booking) => {
    setEditingId(booking.id);
    setSelectedDate(booking.booking_date);
    setSelectedSlot(booking.time_slot);
    setForm({
      client_name: booking.client_name || '',
      phone: booking.phone || '',
      service_type: booking.service_type || '',
      notes: booking.notes || '',
      status: booking.status || 'confirmed',
    });
    setFeedback({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      setFeedback({ type: 'error', text: 'Pilih slot waktu terlebih dahulu.' });
      return;
    }

    setSaving(true);
    setFeedback({ type: '', text: '' });

    const payload = {
      booking_date: selectedDate,
      time_slot: selectedSlot,
      client_name: form.client_name.trim(),
      phone: form.phone.trim(),
      service_type: form.service_type.trim(),
      notes: form.notes.trim(),
      status: form.status || 'confirmed',
    };

    try {
      if (editingId) {
        const { data, error } = await supabase
          .from('bookings')
          .update(payload)
          .eq('id', editingId)
          .select()
          .single();

        if (error) throw error;

        setBookings((prev) => prev.map((b) => (b.id === editingId ? data : b)));
        resetForm();
        setFeedback({ type: 'success', text: 'Perubahan booking berhasil disimpan.' });
      } else {
        const { data, error } = await supabase
          .from('bookings')
          .insert([payload])
          .select()
          .single();

        if (error) throw error;

        setBookings((prev) => [...prev, data]);
        resetForm();
        setFeedback({ type: 'success', text: 'Booking baru berhasil disimpan ke database.' });
      }
      setTimeout(() => setFeedback({ type: '', text: '' }), 3000);
    } catch (err) {
      console.error('Error saving booking:', err);
      setFeedback({
        type: 'error',
        text: err?.message || 'Gagal menyimpan booking ke database.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (booking, nextStatus) => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .update({ status: nextStatus })
        .eq('id', booking.id)
        .select()
        .single();

      if (error) throw error;
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? data : b)));
    } catch (err) {
      console.error('Error updating status:', err);
      setFeedback({ type: 'error', text: 'Gagal memperbarui status booking.' });
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm('Hapus jadwal booking ini?')) return;
    try {
      const { error } = await supabase.from('bookings').delete().eq('id', id);
      if (error) throw error;
      setBookings((prev) => prev.filter((b) => b.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      console.error('Error deleting booking:', err);
      setFeedback({ type: 'error', text: 'Gagal menghapus booking dari database.' });
    }
  };

  const getStatusBadge = (status) => {
    const found = STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0];
    return found;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Jadwal &amp; Booking Studio
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Kelola ketersediaan slot waktu produksi, live streaming, dan konsultasi klien.
          </p>
        </div>

        <span
          className={`self-start sm:self-auto px-3 py-1.5 rounded-full text-xs font-bold border ${
            dbError
              ? 'bg-rose-50 text-rose-700 border-rose-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          {dbError ? 'Database Belum Siap' : 'Database Supabase Aktif'}
        </span>
      </div>

      {dbError && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-semibold">
          <AlertCircle size={18} className="text-rose-600 shrink-0 mt-0.5" />
          <span>{dbError}</span>
        </div>
      )}

      {/* Quick 7-Day Date Strip + Custom Date Picker */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
            <Calendar size={17} className="text-amber-600" />
            <span>Pilih Tanggal</span>
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              if (!editingId) setSelectedSlot('');
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 focus:bg-white focus:border-primary outline-none"
          />
        </div>

        <div className="flex overflow-x-auto sm:grid sm:grid-cols-7 gap-2 pb-1 snap-x">
          {upcomingDays.map((d) => {
            const isSelected = d.iso === selectedDate;
            const count = bookings.filter((b) => b.booking_date === d.iso).length;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => {
                  setSelectedDate(d.iso);
                  if (!editingId) setSelectedSlot('');
                }}
                className={`min-w-[74px] sm:min-w-0 shrink-0 snap-start p-3 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-secondary text-white border-secondary shadow-md'
                    : 'bg-slate-50/70 hover:bg-slate-100 text-slate-700 border-slate-200/70'
                }`}
              >
                <span
                  className={`block text-[10px] font-bold uppercase ${
                    isSelected ? 'text-primary' : 'text-slate-400'
                  }`}
                >
                  {d.dayName}
                </span>
                <span className="block text-lg font-black leading-tight my-0.5">{d.dayNum}</span>
                <span className={`block text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  {d.monthName}
                </span>
                {count > 0 && (
                  <span
                    className={`inline-block mt-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                      isSelected ? 'bg-primary text-slate-950' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {count} slot
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Time Slot Grid + Create/Edit Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: TIME SLOT GRID */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-amber-600" />
              <h2 className="font-extrabold text-base sm:text-lg text-slate-900">
                Slot Waktu ({selectedDate})
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {TIME_SLOTS.length - bookingsOnSelectedDate.length} tersedia
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">Memuat jadwal...</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {TIME_SLOTS.map((slot) => {
                const existing = bookedSlotMap.get(slot);
                const isEditingThis = existing && editingId === existing.id;
                const isSelected = selectedSlot === slot;

                if (existing && !isEditingThis) {
                  return (
                    <div
                      key={slot}
                      className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-left relative"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-sm font-black text-slate-500 line-through">{slot}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(existing)}
                            title="Edit booking"
                            className="text-slate-400 hover:text-secondary transition-colors cursor-pointer"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBooking(existing.id)}
                            title="Hapus booking"
                            className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs font-bold text-slate-800 truncate mt-1">
                        {existing.client_name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{existing.service_type}</p>
                    </div>
                  );
                }

                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-secondary text-white border-secondary shadow-md ring-2 ring-primary/40'
                        : 'bg-white hover:bg-amber-50/60 border-slate-200 hover:border-primary text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-black tabular-nums">{slot}</span>
                      {isSelected && <CheckCircle2 size={16} className="text-primary" />}
                    </div>
                    <span
                      className={`block text-[11px] font-semibold mt-1 ${
                        isSelected ? 'text-primary' : 'text-emerald-600'
                      }`}
                    >
                      {isEditingThis ? 'Sedang Diedit' : isSelected ? 'Dipilih' : 'Tersedia'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: CREATE / EDIT BOOKING FORM */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-5">
            <h2 className="font-extrabold text-base sm:text-lg text-slate-900">
              {editingId ? 'Edit Booking' : 'Tambah Booking Baru'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                <X size={14} />
                <span>Batal</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">Waktu Terpilih:</span>
              <span className="font-black text-secondary">
                {selectedSlot ? `${selectedDate} • ${selectedSlot} WIB` : 'Belum pilih slot'}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Klien / Event *
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={form.client_name}
                  onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                  placeholder="Nama klien atau acara"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                No. WhatsApp / Telepon *
              </label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Nomor WhatsApp aktif"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Jenis Layanan *
              </label>
              <input
                type="text"
                required
                list="booking-service-options"
                value={form.service_type}
                onChange={(e) => setForm({ ...form, service_type: e.target.value })}
                placeholder="Pilih atau ketik layanan"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none font-medium"
              />
              {serviceOptions.length > 0 && (
                <datalist id="booking-service-options">
                  {serviceOptions.map((opt) => (
                    <option key={opt} value={opt} />
                  ))}
                </datalist>
              )}
            </div>

            {editingId && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Status Booking
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none font-medium"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Catatan Lokasi / Teknis
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Lokasi venue atau catatan tambahan"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving || !selectedSlot || Boolean(dbError)}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-sm shadow-md shadow-primary/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {editingId ? <Save size={16} /> : <Plus size={16} />}
              <span>
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Konfirmasi Booking'}
              </span>
            </button>

            {feedback.text && (
              <p
                className={`text-xs font-bold text-center py-2 px-3 rounded-xl border ${
                  feedback.type === 'error'
                    ? 'text-rose-700 bg-rose-50 border-rose-200'
                    : 'text-emerald-700 bg-emerald-50 border-emerald-200'
                }`}
              >
                {feedback.text}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* BOOKINGS TABLE (ALL SAVED BOOKINGS CRUD) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-extrabold text-base text-slate-900">
            Daftar Semua Booking ({bookings.length})
          </h2>
        </div>

        {bookings.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            Belum ada data booking tersimpan di database.
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-slate-100">
              {bookings.map((b) => {
                const statusInfo = getStatusBadge(b.status);
                return (
                  <div key={b.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 block">
                          {b.client_name}
                        </span>
                        <span className="text-xs text-slate-500 block">{b.phone}</span>
                      </div>
                      <span className="text-xs font-bold text-secondary bg-slate-100 px-2.5 py-1 rounded-lg whitespace-nowrap">
                        {b.booking_date} • {b.time_slot}
                      </span>
                    </div>

                    <div className="text-xs text-slate-700">
                      <span className="font-bold">{b.service_type}</span>
                      {b.notes && <p className="text-slate-500 mt-0.5">{b.notes}</p>}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <select
                        value={b.status || 'confirmed'}
                        onChange={(e) => handleStatusChange(b, e.target.value)}
                        className={`text-xs font-bold px-2.5 py-1.5 rounded-full border outline-none cursor-pointer ${statusInfo.badge}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(b)}
                          title="Edit booking"
                          className="p-2 rounded-lg bg-slate-100 hover:bg-secondary text-slate-600 hover:text-white transition-colors cursor-pointer"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(b.id)}
                          title="Hapus booking"
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[11px] border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3.5">Tanggal &amp; Jam</th>
                    <th className="px-5 py-3.5">Klien / Event</th>
                    <th className="px-5 py-3.5">Layanan</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => {
                    const statusInfo = getStatusBadge(b.status);
                    return (
                      <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="font-bold text-slate-900 block">{b.booking_date}</span>
                          <span className="text-xs text-slate-500">{b.time_slot} WIB</span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-bold text-slate-900 block">{b.client_name}</span>
                          <span className="text-xs text-slate-500">{b.phone}</span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-semibold text-slate-700 block">{b.service_type}</span>
                          {b.notes && <span className="text-xs text-slate-400 line-clamp-1">{b.notes}</span>}
                        </td>
                        <td className="px-5 py-3.5">
                          <select
                            value={b.status || 'confirmed'}
                            onChange={(e) => handleStatusChange(b, e.target.value)}
                            className={`text-xs font-bold px-2.5 py-1 rounded-full border outline-none cursor-pointer ${statusInfo.badge}`}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(b)}
                              title="Edit booking"
                              className="p-2 rounded-lg bg-slate-100 hover:bg-secondary text-slate-600 hover:text-white transition-colors cursor-pointer"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteBooking(b.id)}
                              title="Hapus booking"
                              className="p-2 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition-colors cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
