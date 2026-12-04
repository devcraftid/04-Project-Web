# Checklist sebelum produksi

## GitHub
- [ ] Repository diset Private.
- [ ] `assets/js/config.js`, `.env`, `dist/`, `node_modules/`, backup database, serta file data pribadi tidak masuk commit.
- [ ] Periksa seluruh riwayat Git jika secret pernah terlanjur di-commit; rotate/revoke secret tersebut.

## Vercel
- [ ] Build Command: `npm run build`.
- [ ] Output Directory: `dist`.
- [ ] Environment Variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (anon/publishable only).
- [ ] Build berhasil dan `dist/assets/js/config.js` dihasilkan oleh build.
- [ ] Periksa Console browser: tidak ada error CSP, asset 404, atau request gagal.

## Supabase
- [ ] Backup database sebelum migrasi.
- [ ] Jalankan schema/migrasi yang tepat satu kali.
- [ ] Auth Site URL dan redirect allowlist benar.
- [ ] RLS aktif untuk semua tabel aplikasi dan kebijakan diuji.
- [ ] Uji dua akun yang tergabung serta satu akun asing.
- [ ] Uji kode undangan: sekali pakai, kedaluwarsa, ruang penuh, dan peran ganda.
- [ ] Periksa log Auth dan database setelah uji coba.

## Uji perilaku aplikasi
- [ ] Login, onboarding, logout, perubahan profil.
- [ ] CRUD setiap menu dan error state.
- [ ] Realtime pada dua sesi berbeda.
- [ ] Private notes dan Time Capsule tidak bocor ke akun yang tidak berhak.
- [ ] WhatsApp share hanya menyiapkan pesan; pengguna menekan Send sendiri.

Checklist ini manual. Paket source tidak dapat membuktikan konfigurasi aktual proyek Supabase atau pengujian akses sudah berhasil.
