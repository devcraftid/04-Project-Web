# REFF INK — Portal Layanan Service Printer & Isi Ulang Tinta

Website resmi dan sistem manajemen layanan (CMS, Tracking Service, & Inventory) untuk **REFF INK** — pusat layanan service printer berbagai merek, isi ulang tinta, penjualan sparepart, dan pemantauan status perbaikan berbasis nomor nota.

Dibangun sebagai aplikasi **Multi-Page Vite** dengan **HTML5**, **Tailwind CSS v4**, **Vanilla JavaScript (ES Modules)**, **Phosphor Icons**, dan **Supabase** sebagai backend database, autentikasi admin, serta penyimpanan gambar.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi](#teknologi)
- [Struktur Folder](#struktur-folder)
- [Peta Halaman Aplikasi](#peta-halaman-aplikasi)
- [Database & Storage Supabase](#database--storage-supabase)
- [Instalasi & Menjalankan Lokal](#instalasi--menjalankan-lokal)
- [Perintah NPM](#perintah-npm)
- [Deployment](#deployment)

---

## Fitur Utama

### 1. Halaman Publik
- **Beranda (`index.html`):** Hero banner dinamis dari `website_settings`, layanan unggulan (`is_unggulan`), keunggulan layanan, tombol kontak cepat WhatsApp, dan informasi kontak toko.
- **Layanan (`layanan.html`):** Daftar lengkap layanan perbaikan & isi ulang tinta beserta tombol konsultasi/order langsung ke WhatsApp.
- **Daftar Harga (`harga.html`):** Tabel daftar harga yang dikelompokkan berdasarkan kategori (`tinta`, `jasa`, dan `sparepart`).
- **Promo (`promo.html`):** Kartu promo aktif dengan harga coret, harga promo, badge, dan tombol klaim via WhatsApp.
- **Tracking Service (`tracking.html`):** Pelacakan status perbaikan printer pelanggan secara real-time berdasarkan **nomor nota** (`menunggu`, `dicek`, `diperbaiki`, `selesai`, `diambil`).
- **Galeri (`galeri.html`), Tentang Kami (`tentang.html`), & FAQ (`faq.html`):** Dokumentasi foto hasil pekerjaan, profil perusahaan, testimoni pelanggan (`testimonials`), dan daftar pertanyaan umum.

### 2. Panel Admin (`admin/`)
Seluruh halaman admin dilindungi autentikasi Supabase melalui [`src/auth.js`](./src/auth.js):
- **Login (`admin/login.html`):** Autentikasi admin menggunakan Email & Password Supabase Auth.
- **Dashboard (`admin/index.html`):** Ringkasan navigasi dan status konten sistem.
- **Tracking Servis (`admin/service.html`) & Riwayat (`admin/history.html`):** Kelola antrean servis masuk, pembaruan status, biaya, teknisi, pencatatan pemakaian sparepart (`JSONB`), serta riwayat servis selesai/diambil.
- **Manajemen Stok (`admin/stok.html`):** CRUD stok barang (`inventory`) seperti tinta dan sparepart yang **otomatis berkurang** melalui trigger database ketika status servis diubah menjadi `'Diambil'`.
- **Manajemen Konten Website:**
  - **Pengaturan Toko (`admin/pengaturan.html`):** Nama toko, alamat, nomor WhatsApp, tentang kami, banner, logo, dan teks CTA.
  - **Layanan (`admin/layanan.html`), Harga (`admin/harga.html`), & Promo (`admin/promo.html`)**
  - **Galeri (`admin/galeri.html`), FAQ (`admin/faq.html`), & Testimoni (`admin/testimoni.html`)**

---

## Teknologi

| Kategori | Paket / Layanan |
| :--- | :--- |
| **Build Tool** | Vite `^8.1.3` (konfigurasi multi-page di `vite.config.js`) |
| **Styling & Ikon** | Tailwind CSS `^4.3.2` (`@tailwindcss/vite`), Phosphor Icons (`@phosphor-icons/web`), Google Fonts (`Inter`) |
| **Frontend Logic** | HTML5 & Vanilla JavaScript (ES Modules) |
| **Backend & Database** | Supabase (`@supabase/supabase-js` `^2.110.0`) — Auth, Postgres, Triggers, RLS, Storage |

---

## Struktur Folder

```text
ReffIng/
├── admin/                        # 12 halaman Panel Admin (terlindungi auth.js)
│   ├── faq.html
│   ├── galeri.html
│   ├── harga.html
│   ├── history.html
│   ├── index.html
│   ├── layanan.html
│   ├── login.html
│   ├── pengaturan.html
│   ├── promo.html
│   ├── service.html
│   ├── stok.html
│   └── testimoni.html
├── src/
│   ├── auth.js                   # Guard autentikasi admin, login/logout, & toggle sidebar mobile
│   ├── main.js                   # Logic fetch & render data publik dari Supabase
│   ├── style.css                 # Entry Tailwind CSS v4, theme tokens, & animasi
│   └── supabase.js               # Inisialisasi client Supabase (env + fallback)
├── supabase/
│   └── schema.sql                # Skema lengkap 9 tabel, trigger stok, RLS, & storage bucket
├── index.html                    # Halaman Beranda
├── layanan.html                  # Halaman Layanan
├── harga.html                    # Halaman Daftar Harga
├── promo.html                    # Halaman Promo
├── tracking.html                 # Halaman Tracking Service
├── galeri.html                   # Halaman Galeri
├── tentang.html                  # Halaman Tentang Kami
├── faq.html                      # Halaman FAQ
├── .env.example                  # Template environment variables Supabase
├── .gitignore                    # Aturan file yang diabaikan Git
├── package.json                  # Dependensi & skrip NPM
├── package-lock.json             # Lockfile dependensi
└── vite.config.js                # Konfigurasi multi-page Vite & Tailwind CSS
```

---

## Peta Halaman Aplikasi

| Area | File HTML | Fungsi |
| :--- | :--- | :--- |
| **Publik** | `index.html`, `layanan.html`, `harga.html`, `promo.html` | Informasi toko, layanan, harga, & promo |
| **Publik** | `tracking.html`, `galeri.html`, `tentang.html`, `faq.html` | Lacak nota servis, galeri, profil, & tanya jawab |
| **Admin** | `admin/login.html`, `admin/index.html` | Login admin & dashboard utama |
| **Admin** | `admin/service.html`, `admin/history.html`, `admin/stok.html` | Tracking perbaikan, riwayat, & stok barang |
| **Admin** | `admin/pengaturan.html`, `admin/layanan.html`, `admin/harga.html`, `admin/promo.html`, `admin/galeri.html`, `admin/faq.html`, `admin/testimoni.html` | CMS konten website publik |

---

## Database & Storage Supabase

Skema lengkap tersedia di [`supabase/schema.sql`](./supabase/schema.sql) dan mencakup:

- **9 Tabel Utama:**
  - `website_settings` — Pengaturan toko, kontak WhatsApp, hero banner, dan profil (default `id = 1`)
  - `services` — Layanan perbaikan & isi ulang tinta (`is_unggulan` untuk highlight beranda)
  - `pricing` — Daftar harga per kategori (`tinta`, `jasa`, `sparepart`)
  - `promos` — Promo aktif dengan harga awal, harga promo, dan badge
  - `gallery` — Dokumentasi gambar per kategori
  - `faqs` — Pertanyaan dan jawaban umum
  - `testimonials` — Ulasan dan rating pelanggan
  - `service_tracking` — Data nota servis (`no_nota`, `status`, `biaya`, `teknisi`, `spareparts_terpakai`)
  - `inventory` — Stok tinta dan sparepart (`stok`, `harga_satuan`)
- **Trigger Otomatis:**
  - `update_updated_at_column()` untuk memperbarui kolom `updated_at` pada `service_tracking` dan `inventory`.
  - `reduce_stock_on_complete()` untuk otomatis mengurangi `inventory.stok` berdasarkan `spareparts_terpakai` ketika status servis berubah menjadi `'Diambil'`.
- **Storage Bucket (`public_images`):** Bucket publik untuk unggahan gambar dengan akses baca publik dan CRUD khusus admin terautentikasi.

---

## Instalasi & Menjalankan Lokal

### Prasyarat
- **Node.js** versi 18 atau lebih baru (disarankan LTS / v20+)
- Akun & proyek **Supabase**

### Langkah-langkah

1. **Masuk ke direktori proyek:**
   ```bash
   cd ReffIng
   ```

2. **Install dependensi:**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables:**
   Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
   *(Di PowerShell Windows: `Copy-Item .env.example .env`)*

   Isi dengan kredensial dari **Supabase Dashboard → Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Setup Database & Akun Admin Supabase:**
   - Buka **SQL Editor** di dashboard Supabase dan jalankan seluruh isi [`supabase/schema.sql`](./supabase/schema.sql).
   - Buat user admin di **Authentication → Users** (Email/Password) untuk login ke `/admin/login.html`.

5. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan secara lokal (biasanya di `http://localhost:5173`).

---

## Perintah NPM

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Vite dengan HMR |
| `npm run build` | Membangun seluruh 20 halaman HTML & aset produksi ke folder `dist/` |
| `npm run preview` | Menjalankan pratinjau lokal dari hasil build produksi (`dist/`) |

---

## Deployment

Proyek ini adalah aplikasi multi-page statis yang dibundel oleh Vite (`vite.config.js`):

1. Jalankan `npm run build` (atau atur **Build Command** menjadi `npm run build` dan **Output Directory** ke `dist` di Vercel/Netlify/Cloudflare Pages).
2. Jika menggunakan environment variables `.env`, tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` pada pengaturan hosting Anda.
