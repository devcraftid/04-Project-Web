# Setup Supabase — Our Journey

1. Buka Supabase SQL Editor.
2. Jalankan seluruh `database/schema.sql` dari awal sampai akhir. Jika sebagian schema sudah pernah dijalankan dan muncul error policy/table yang sudah ada, kirim pesan error pertama; jangan menghapus tabel berisi data.
3. Untuk lokal, salin `assets/js/config.example.js` menjadi `assets/js/config.js` lalu isi Project URL dan anon/publishable key. Untuk Vercel, jangan commit `config.js`; set Environment Variables `SUPABASE_URL` dan `SUPABASE_ANON_KEY`, lalu biarkan build menghasilkan konfigurasi tersebut.
4. Buat dua akun di Supabase → Authentication → Users. Website ini tidak menyediakan pendaftaran publik.
5. Jalankan website lewat Live Server/HTTPS, lalu login dengan akun pertama. Pengguna akan diarahkan ke `onboarding.html` untuk mengisi Data Diri dan membuat ruang pasangan.
6. Di halaman Data Diri, buat kode undangan sekali pakai yang berlaku 24 jam. Login dengan akun kedua, isi Data Diri, pilih “Gabung ruang pasangan”, tempel kode undangan tersebut, dan pilih peran yang berbeda dari akun pertama.
7. Semua halaman sekarang membaca data dari Supabase dan formulir menyimpan data ke database. Realtime bekerja jika tabel sudah dimasukkan ke publication `supabase_realtime` (bagian akhir schema mengaturnya bila publication tersedia).

## Catatan keamanan
- Jangan pernah menaruh service_role key di browser.
- Tabel time_capsules, private_notes, wishlists, dan memories memiliki kebijakan akses berbeda; uji dengan kedua akun.
- Jika `supabase_realtime` belum tersedia atau tabel belum ditambahkan, aktifkan Realtime untuk tabel terkait dari Supabase Dashboard.


## Security hardening

For a fresh project, the end of `schema.sql` includes this migration. For a project already using the earlier schema, back up the database and run `security-hardening.sql` once. It replaces UUID-based workspace joining with short-lived one-time invite tokens, protects ownership fields, and adds a read-only database audit trail. The security page is not a full IDS: failed logins and blocked network/API requests must be reviewed in Supabase/Vercel provider logs.


## Deploy and security monitoring

- Vercel security headers are configured in `vercel.json`; inspect the browser console after deployment for CSP violations.
- Use HTTPS and set the production Site URL and exact redirect URLs in Supabase Auth.
- The Security page records successful database mutations in `security_events`. It is an audit trail, not a full intrusion detection system. Failed login attempts and blocked requests must be checked in Supabase Auth/API logs and Vercel logs.
- See `SECURITY.md` for the threat model, migration steps, and pre-production test checklist.


## GitHub/Vercel build

Repository memakai `package.json`, `scripts/build.mjs`, `tailwind.config.cjs`, dan `vercel.json`. Di Vercel, set Build Command `npm run build`, Output Directory `dist`, serta environment variables `SUPABASE_URL` dan `SUPABASE_ANON_KEY`. Build akan gagal jika URL tidak valid atau key terlihat seperti service-role/secret. Nilai anon/publishable tetap terlihat di browser dan harus dilindungi oleh RLS.
