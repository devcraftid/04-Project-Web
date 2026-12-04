import { useState } from 'react';
import { Save, KeyRound, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [newPassword, setNewPassword] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSavingName(true);
    try {
      const { error: updateErr } = await supabase
        .from('profiles')
        .update({ full_name: fullName.trim() })
        .eq('id', user.id);

      if (updateErr) throw updateErr;
      await refreshProfile();
      setMessage('Nama profil berhasil diperbarui.');
    } catch (err) {
      setError(err.message || 'Gagal memperbarui profil.');
    } finally {
      setSavingName(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    if (newPassword.length < 6) {
      setError('Password baru minimal 6 karakter.');
      return;
    }

    setSavingPass(true);
    try {
      const { error: passErr } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (passErr) throw passErr;
      setNewPassword('');
      setMessage('Password berhasil diperbarui.');
    } catch (err) {
      setError(err.message || 'Gagal mengubah password.');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Profil &amp; Akun Admin</h1>
        <p className="text-sm text-stone-500">Kelola informasi akun kasir/admin Anda</p>
      </div>

      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleUpdateProfile}
        className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4 shadow-xs"
      >
        <h2 className="font-bold text-stone-900">Informasi Profil</h2>
        <div>
          <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
            Email Akun
          </label>
          <input
            type="text"
            value={user?.email || ''}
            disabled
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-500 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
            Nama Lengkap
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            required
          />
        </div>
        <button
          type="submit"
          disabled={savingName}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold"
        >
          <Save className="w-4 h-4" />
          {savingName ? 'Menyimpan...' : 'Simpan Profil'}
        </button>
      </form>

      <form
        onSubmit={handleUpdatePassword}
        className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4 shadow-xs"
      >
        <h2 className="font-bold text-stone-900">Ubah Password</h2>
        <div>
          <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
            Password Baru
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            required
          />
        </div>
        <button
          type="submit"
          disabled={savingPass}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-bold"
        >
          <KeyRound className="w-4 h-4" />
          {savingPass ? 'Memproses...' : 'Perbarui Password'}
        </button>
      </form>
    </div>
  );
}
