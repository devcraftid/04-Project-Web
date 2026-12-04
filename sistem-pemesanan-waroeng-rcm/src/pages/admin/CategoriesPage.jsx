import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, X, Search, Tags, Utensils, Sparkles } from 'lucide-react';
import {
  getCategoriesWithCount,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../services/menuService';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';

const SUGGESTED_CATEGORIES = [
  { name: 'Paket Juara', description: 'Paket nasi lengkap dengan lauk utama, tahu/tempe, sambal, dan lalapan' },
  { name: 'Menu Spesial', description: 'Hidangan khas racikan andalan Waroeng RCM Kang Abuy' },
  { name: 'Lauk Satuan', description: 'Pilihan ayam, bebek, lele, dan lauk goreng/bakar tanpa nasi' },
  { name: 'Minuman', description: 'Aneka minuman dingin dan hangat penyegar dahaga' },
  { name: 'Pelengkap & Sambal', description: 'Tambahan nasi, tahu, tempe, lalapan, kerupuk, dan aneka sambal' },
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [addingPreset, setAddingPreset] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const data = await getCategoriesWithCount();
      setCategories(data);
    } catch (err) {
      setError('Gagal memuat kategori.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useSupabaseRealtime(['categories', 'products'], loadData);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q))
    );
  }, [categories, searchQuery]);

  const missingPresets = useMemo(() => {
    const existingNames = new Set(categories.map((c) => c.name.toLowerCase()));
    return SUGGESTED_CATEGORIES.filter((s) => !existingNames.has(s.name.toLowerCase()));
  }, [categories]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await updateCategory(editing.id, { name, description });
      } else {
        await createCategory({ name, description });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan kategori.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddMissingPresets = async () => {
    if (missingPresets.length === 0) return;
    setAddingPreset(true);
    try {
      for (const preset of missingPresets) {
        await createCategory(preset);
      }
      await loadData();
    } catch (err) {
      alert('Gagal menambahkan kategori rekomendasi: ' + err.message);
    } finally {
      setAddingPreset(false);
    }
  };

  const handleDelete = async (cat) => {
    const warnText =
      cat.product_count > 0
        ? `Kategori "${cat.name}" masih memiliki ${cat.product_count} menu. Menghapus kategori ini akan mengosongkan kategori pada menu tersebut. Lanjutkan?`
        : `Hapus kategori "${cat.name}"?`;
    if (!window.confirm(warnText)) return;

    try {
      await deleteCategory(cat.id);
      await loadData();
    } catch (err) {
      alert('Gagal menghapus kategori: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Kelola Kategori</h1>
          <p className="text-sm text-stone-500">
            Atur pengelompokan menu agar tampil rapi di halaman pelanggan
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {missingPresets.length > 0 && (
            <button
              type="button"
              disabled={addingPreset}
              onClick={handleAddMissingPresets}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 active:scale-95 text-orange-800 text-xs sm:text-sm font-bold transition-all"
            >
              <Sparkles className="w-4 h-4" />
              {addingPreset
                ? 'Menambahkan...'
                : `Isi ${missingPresets.length} Kategori Standar`}
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F05A28] hover:bg-[#d94a1b] active:scale-95 text-white text-sm font-bold shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            Tambah Kategori
          </button>
        </div>
      </div>

      {/* Ringkasan & Pencarian */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#F05A28] flex items-center justify-center shrink-0">
            <Tags className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-stone-500 font-medium">Total Kategori Aktif</p>
            <p className="text-lg font-extrabold text-stone-900">
              {categories.length} Kategori
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama kategori..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#F05A28] text-sm"
          />
        </div>
      </div>

      {/* Daftar Kartu Kategori yang Rapi */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-white border border-stone-200 animate-pulse"
            />
          ))}
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-2">
          <Tags className="w-10 h-10 text-stone-300 mx-auto" />
          <p className="font-bold text-stone-700 text-sm">
            {searchQuery
              ? 'Kategori tidak ditemukan.'
              : 'Belum ada kategori. Tambahkan kategori atau gunakan tombol "Isi Kategori Standar".'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#F05A28] flex items-center justify-center shrink-0">
                      <Utensils className="w-4 h-4" />
                    </div>
                    <h2 className="font-extrabold text-base text-stone-900 truncate">
                      {cat.name}
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-bold shrink-0">
                    {cat.product_count} Menu
                  </span>
                </div>

                <p className="text-xs text-stone-500 leading-relaxed line-clamp-2">
                  {cat.description || 'Belum ada deskripsi untuk kategori ini.'}
                </p>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100 active:scale-95 text-xs font-bold transition-all"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 active:scale-95 text-xs font-bold transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Kategori */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl animate-pop">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-stone-900">
                {editing ? 'Edit Kategori' : 'Tambah Kategori'}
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
              {!editing && missingPresets.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase text-stone-400 mb-1.5">
                    Pilih Cepat (Opsional)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {missingPresets.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setName(preset.name);
                          setDescription(preset.description);
                        }}
                        className="px-2.5 py-1 rounded-full bg-orange-50 hover:bg-orange-100 text-[#F05A28] text-xs font-semibold transition-colors"
                      >
                        + {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Nama Kategori *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Paket Juara, Minuman"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#F05A28] text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Deskripsi (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Keterangan singkat kategori"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#F05A28] text-sm"
                />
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
                  className="px-5 py-2 rounded-xl bg-[#F05A28] hover:bg-[#d94a1b] active:scale-95 text-white text-sm font-bold transition-all"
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
