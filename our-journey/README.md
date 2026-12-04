# Our Journey — Private Space

Website pasangan berbasis HTML/CSS/JavaScript dengan Supabase Auth, PostgreSQL, RLS, dan Realtime. Paket deploy ini tidak menyimpan konfigurasi Supabase aktif di source repository; `assets/js/config.js` dibuat saat build dari Environment Variables.

## Deploy ke GitHub + Vercel

1. Buat repository GitHub **Private** dan upload file proyek ini. Pastikan `assets/js/config.js`, `.env`, `dist/`, dan `node_modules/` tidak masuk repository (sudah diatur dalam `.gitignore`).
2. Impor repository ke Vercel.
3. Di Vercel → Project → Settings → Environment Variables, tambahkan:
   - `SUPABASE_URL` = Project URL dari Supabase.
   - `SUPABASE_ANON_KEY` = anon/publishable key dari Supabase.
4. Pastikan nilai tersebut hanya anon/publishable key. Jangan pernah masukkan `service_role`, `sb_secret`, password database, atau token rahasia.
5. Deploy. `vercel.json` menjalankan `npm install` dan `npm run build`; hasil situs berada di `dist/`.
6. Di Supabase → Authentication → URL Configuration, set Site URL ke domain Vercel produksi dan tambahkan URL redirect yang diperlukan.
7. Jalankan pengujian checklist di `SECURITY.md` sebelum memasukkan data pribadi.

## Build lokal

1. Pasang Node.js versi LTS.
2. Salin `.env.example` menjadi `.env` dan isi `SUPABASE_URL` serta `SUPABASE_ANON_KEY`.
3. Jalankan `npm install`, lalu `npm run build`.
4. Hasil situs akan ada di `dist/`. Jangan commit `.env` atau folder `dist/`.

Untuk dev lokal sederhana, salin `assets/js/config.example.js` menjadi `assets/js/config.js`, lalu isi URL dan anon/publishable key. `config.js` sudah diabaikan oleh Git.

## Database

- Proyek baru: jalankan seluruh `database/schema.sql` satu kali di Supabase SQL Editor.
- Proyek lama: backup database dahulu, kemudian jalankan `database/security-hardening.sql` sesuai panduan `SECURITY.md`.
- Jangan menjalankan ulang schema awal secara membabi buta pada database berisi data.

## Keamanan dan batasan

- Supabase anon/publishable key bukan rahasia dan akan terlihat di browser. RLS wajib membatasi semua data.
- `security_events` adalah audit trail untuk perubahan database yang berhasil, bukan IDS/WAF dan bukan pencatat semua login gagal.
- Akun dibuat secara manual di Supabase Auth; tidak ada pendaftaran publik.
- WhatsApp menggunakan Click to Chat: pengguna memeriksa dan menekan Kirim sendiri.
- Tidak ada jaminan website 100% tidak dapat diretas. Uji akses dua akun pasangan dan satu akun asing sebelum produksi.
