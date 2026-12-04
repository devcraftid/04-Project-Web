import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Lock, ArrowLeft, Mail, ShieldCheck, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const GitHubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);
  const navigate = useNavigate();

  const triggerError = (message) => {
    setError(message);
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;
      navigate('/admin');
    } catch {
      triggerError('Email atau password tidak valid.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider) => {
    setOauthLoading(provider);
    setError(null);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/admin`,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      console.error('OAuth login error:', err);
      triggerError(`Login dengan ${provider === 'google' ? 'Google' : 'GitHub'} belum tersedia atau dibatalkan.`);
      setOauthLoading('');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Left Side - Brand & Showcase */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-secondary p-12 xl:p-16 flex-col justify-between">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=2070&auto=format&fit=crop"
            alt="Camera and Laptop Equipment Background"
            className="w-full h-full object-cover opacity-25 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/95 via-secondary/80 to-secondary" />
        </div>

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3 text-white group">
            <img src="/admin-logo.png" alt="Creative Box Logo" className="h-14 w-14 rounded-xl bg-[#f5f5f5] object-contain scale-105 shadow-sm" />
            <div className="border-l border-white/20 pl-3">
              <span className="block font-black text-xs tracking-wider">MULTIMEDIA</span>
              <span className="block text-[10px] tracking-widest text-primary font-bold uppercase">Creative Box</span>
            </div>
          </Link>
        </div>

        <div className="relative z-10 max-w-xl my-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="w-16 h-1 bg-primary mb-6 rounded-full" />
            <h1 className="text-4xl xl:text-5xl font-extrabold text-white tracking-tight leading-tight mb-5">
              Creative Box{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-300">
                Admin Portal
              </span>
            </h1>
            <p className="text-slate-300 text-base xl:text-lg leading-relaxed">
              Sistem manajemen konten terpadu untuk mengelola layanan, daftar harga, portofolio proyek, dan pesan klien dengan aman.
            </p>
          </motion.div>
        </div>

        <div className="relative z-10 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md p-5">
          <p className="text-xs text-slate-300 leading-relaxed">
            &ldquo;Kualitas visual terbaik dimulai dari manajemen produksi yang terstruktur dan responsif.&rdquo;
          </p>
          <p className="text-xs font-bold text-primary mt-2 uppercase tracking-wider">
            Multimedia Creative Box • Production Studio
          </p>
        </div>
      </div>

      {/* Right Side - Split Sign-In Form with OAuth */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-5 sm:px-12 md:px-20 xl:px-28 py-16 lg:py-12 relative bg-background min-h-screen">
        <div className="absolute top-6 left-5 sm:top-8 sm:left-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-600 hover:text-secondary transition-colors font-bold group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md mx-auto"
        >
          <div className="mb-8 text-center lg:text-left">
            <div className="mb-5 relative inline-block mx-auto lg:mx-0 rounded-2xl bg-[#f5f5f5] shadow-md overflow-hidden">
              <img src="/admin-logo.png" alt="Spacer" className="h-28 w-28 opacity-0 pointer-events-none" />
              <img
                src="/admin-logo.png"
                alt="Creative Box Text"
                className="absolute inset-0 h-28 w-28 object-contain scale-105"
                style={{ clipPath: 'polygon(0 70%, 100% 70%, 100% 100%, 0 100%)' }}
              />
              <div
                className="absolute inset-0"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 70%, 0 70%)' }}
              >
                <motion.img
                  src="/admin-logo.png"
                  alt="Creative Box Dice"
                  className="w-full h-full object-contain scale-105"
                  animate={{
                    y: [0, -16, 0, 0, 0],
                    rotateY: [0, 0, 0, 360, 360],
                    scale: [1, 1.08, 1, 1, 1],
                  }}
                  transition={{
                    duration: 4,
                    times: [0, 0.2, 0.4, 0.8, 1],
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              Masuk ke Akun Admin
            </h2>
            <p className="text-slate-600 text-sm mt-1.5">
              Pilih metode masuk dengan akun terhubung atau gunakan email admin.
            </p>
          </div>

          <motion.div animate={shake ? { x: [-8, 8, -8, 8, 0] } : {}} transition={{ duration: 0.35 }}>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-xs sm:text-sm font-semibold flex items-center gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* OAuth Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={() => handleOAuthLogin('google')}
                disabled={Boolean(oauthLoading) || loading}
                className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {oauthLoading === 'google' ? (
                  <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
                ) : (
                  <GoogleIcon />
                )}
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => handleOAuthLogin('github')}
                disabled={Boolean(oauthLoading) || loading}
                className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {oauthLoading === 'github' ? (
                  <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
                ) : (
                  <GitHubIcon />
                )}
                <span>GitHub</span>
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-6">
              <div className="w-full border-t border-slate-200" />
              <span className="bg-background px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                atau lanjutkan dengan email
              </span>
              <div className="w-full border-t border-slate-200" />
            </div>

            {/* Email & Password Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Alamat Email
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                  </div>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 text-foreground placeholder:text-slate-400 rounded-xl focus:ring-4 focus:ring-primary/15 focus:border-primary outline-none transition-all text-sm font-medium shadow-xs"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@creativebox.id"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                  </div>
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="w-full pl-10 pr-11 py-3 bg-white border border-slate-200 text-foreground placeholder:text-slate-400 rounded-xl focus:ring-4 focus:ring-primary/15 focus:border-primary outline-none transition-all text-sm font-medium shadow-xs"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-primary transition-colors focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || Boolean(oauthLoading)}
                className="w-full bg-gradient-to-r from-primary to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold py-3.5 rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all mt-2 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2.5 text-sm tracking-wide cursor-pointer group"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                ) : (
                  <ShieldCheck size={18} className="group-hover:scale-110 transition-transform" />
                )}
                <span>{loading ? 'MEMVERIFIKASI...' : 'MASUK SEKARANG'}</span>
              </button>
            </form>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
