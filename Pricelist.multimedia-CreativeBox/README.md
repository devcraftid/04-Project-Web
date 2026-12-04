# Multimedia Creative Box

Website resmi dan Content Management System (CMS) terpadu untuk **Multimedia Creative Box** — layanan produksi multimedia, *live cam multi-camera*, *live streaming event*, dokumentasi foto/video, serta penyewaan perlengkapan broadcast.

Dibangun dengan **React 19**, **Vite 8**, **Tailwind CSS v4**, **Framer Motion**, dan **Supabase** sebagai backend database, autentikasi, serta penyimpanan aset media.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi](#teknologi)
- [Struktur Folder](#struktur-folder)
- [Peta Rute Aplikasi](#peta-rute-aplikasi)
- [Database & Storage Supabase](#database--storage-supabase)
- [Instalasi & Menjalankan Lokal](#instalasi--menjalankan-lokal)
- [Perintah NPM](#perintah-npm)
- [Deployment (Vercel)](#deployment-vercel)

---

## Fitur Utama

### 1. Halaman Publik
- **Beranda (`/`):** Hero interaktif (`HeroSunlitStudio`) dengan showcase layanan dan peralatan, ringkasan keunggulan studio, daftar layanan, marquee logo klien dua arah (`ClientLogoMarquee`), formulir kontak cepat, serta panel tanya jawab interaktif (`FaqSignedPane`).
- **Layanan (`/services`):** Daftar layanan produksi multimedia lengkap dengan tombol konsultasi langsung via WhatsApp.
- **Daftar Harga (`/price-list`):** Tampilan kartu paket harga dengan filter kategori (mendukung parameter query kategori), daftar fitur paket, badge/ribbon promo, dan tombol pemesanan langsung ke WhatsApp.
- **Portofolio & Galeri (`/projects`):** Galeri responsif dengan tab filter otomatis (`Semua`, `Foto`, `Video & Reel`, serta kategori jika tersedia) dan lightbox pemutar media untuk foto serta video dari **YouTube / Shorts**, **Instagram Reels / Post**, **TikTok**, **Vimeo**, **Google Drive**, maupun file video langsung (`.mp4`, `.webm`, `.ogg`, `.mov`, `.m4v`).
- **Tentang Kami (`/about`):** Profil perusahaan, sejarah, visi & misi, statistik studio (4 metrik yang dapat diatur dari admin), keunggulan utama, dan daftar klien.
- **Hubungi Kami (`/contact`):** Kartu kontak langsung (Google Maps, WhatsApp, Email, Instagram), peta lokasi tersemat, dan formulir pesan yang langsung tersimpan ke tabel `contact_messages`.

### 2. Pengalaman Pengguna & Tema
- **Mode Terang & Gelap (*Light / Dark Mode*):** Dikelola melalui `ThemeContext` dengan preferensi tersimpan di `localStorage` (`creativebox_theme`) dan mengikuti preferensi sistem secara default.
- **Tema Warna Dinamis:** Warna utama (`primary_color`, `secondary_color`, `bg_color`, `text_color`) dapat diubah dari CMS dan diterapkan otomatis saat aplikasi dimuat.
- **Navigasi Responsif:** Navbar desktop dengan indikator progress scroll (`Navbar`) serta navigasi bawah khusus mobile (`MobileNavBar`) lengkap dengan menu drawer dan akses cepat WhatsApp.
- **Efek Visual Interaktif:** `PigmentTrail` dan `UserCursor` untuk pengalaman eksplorasi halaman publik yang lebih hidup.

### 3. Panel Admin & CMS (`/admin`)
- **Autentikasi (`/admin/login`):** Login menggunakan Email & Password atau OAuth (**Google** & **GitHub**) melalui Supabase Auth, dilindungi oleh `AdminLayout`.
- **Dashboard (`/admin`):** Ringkasan jumlah data layanan, peralatan, klien, FAQ, dan pesan masuk beserta pintasan cepat.
- **Manajemen Konten & Operasional:**
  - **Pengaturan Umum (`/admin/settings`):** Hero title/subtitle, logo, hero banner, nomor WhatsApp, email, alamat, tautan media sosial, Google Maps embed URL, palet warna tema, dan banner promo.
  - **Tentang Kami (`/admin/about`):** Sejarah perusahaan, visi, misi, foto tim, dan 4 kartu statistik.
  - **Keunggulan Kami (`/admin/advantages`):** CRUD daftar nilai jual dan keunggulan studio.
  - **Layanan Kami (`/admin/services`):** CRUD layanan beserta upload gambar ke Supabase Storage.
  - **Paket Harga (`/admin/pricelist`):** CRUD item pricelist lengkap dengan harga, subtitle, ribbon/badge, fitur per baris, gambar, dan urutan tampil.
  - **Project Galeri (`/admin/projects`):** CRUD portofolio foto & tautan video beserta nama klien dan tanggal selesai.
  - **Logo Klien (`/admin/clients`):** CRUD logo dan nama klien yang tampil di marquee.
  - **Rental Equipment (`/admin/equipments`):** CRUD daftar peralatan sewa.
  - **FAQ (`/admin/faqs`):** CRUD daftar pertanyaan dan jawaban.
  - **Jadwal & Booking (`/admin/scheduling`):** Manajemen jadwal dan slot booking studio (CRUD penuh + ubah status `confirmed`, `pending`, `completed`, `cancelled` pada tabel `bookings`).
  - **Pesan Masuk (`/admin/inbox`):** Membaca dan menghapus pesan yang dikirim pengunjung melalui form kontak.

---

## Teknologi

| Kategori | Paket / Layanan |
| :--- | :--- |
| **Framework & Build** | React `^19.2.7`, Vite `^8.1.1`, `@vitejs/plugin-react` `^6.0.3` |
| **Routing** | React Router DOM `^7.18.1` |
| **Styling & Animasi** | Tailwind CSS `^4.3.2` (`@tailwindcss/vite`), Framer Motion `^12.42.2`, Lucide React `^1.23.0` |
| **Backend & Database** | Supabase (`@supabase/supabase-js` `^2.110.0`) — Postgres, Auth, RLS, Storage |
| **Linter** | Oxlint `^1.71.0` |
| **Hosting** | Vercel (konfigurasi SPA rewrite di `vercel.json`) |

---

## Struktur Folder

```text
Pricelist.multimedia-CreativeBox/
├── public/
│   └── admin-logo.png                # Logo utama aplikasi & favicon
├── src/
│   ├── components/
│   │   ├── layout/                   # Komponen kerangka halaman & navigasi
│   │   │   ├── AdminLayout.jsx       # Shell sidebar & proteksi autentikasi admin
│   │   │   ├── Footer.jsx            # Footer publik
│   │   │   ├── MainLayout.jsx        # Layout utama halaman publik + transisi & tombol scroll-to-top
│   │   │   ├── MobileNavBar.jsx      # Bottom navigation bar & sheet menu untuk mobile
│   │   │   ├── Navbar.jsx            # Header navigasi desktop + scroll indicator & theme toggle
│   │   │   └── ScrollToTop.jsx       # Reset posisi scroll setiap perpindahan rute
│   │   ├── ClientLogoMarquee.jsx     # Marquee logo klien dua arah
│   │   ├── FaqSignedPane.jsx         # Panel FAQ interaktif
│   │   ├── HeroSunlitStudio.jsx      # Bagian Hero halaman beranda
│   │   ├── PigmentTrail.jsx          # Efek visual jejak warna pada kanvas
│   │   └── UserCursor.jsx            # Kursor kustom dengan label studio
│   ├── context/
│   │   └── ThemeContext.jsx          # Provider & hook tema Light/Dark Mode
│   ├── lib/
│   │   └── supabase.js               # Inisialisasi client Supabase
│   ├── pages/
│   │   ├── admin/                    # Seluruh halaman Panel Admin & CMS
│   │   │   ├── AdminAbout.jsx
│   │   │   ├── AdminAdvantages.jsx
│   │   │   ├── AdminClients.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminEquipments.jsx
│   │   │   ├── AdminFaqs.jsx
│   │   │   ├── AdminInbox.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── AdminPriceList.jsx
│   │   │   ├── AdminProjects.jsx
│   │   │   ├── AdminScheduling.jsx
│   │   │   ├── AdminServices.jsx
│   │   │   └── AdminSettings.jsx
│   │   ├── About.jsx                 # Halaman Tentang Kami
│   │   ├── Contact.jsx               # Halaman Hubungi Kami
│   │   ├── Home.jsx                  # Halaman Beranda
│   │   ├── Projects.jsx              # Halaman Portofolio & Galeri
│   │   ├── PublicPriceList.jsx       # Halaman Daftar Harga
│   │   └── Services.jsx              # Halaman Layanan
│   ├── App.jsx                       # Konfigurasi rute & sinkronisasi tema dari database
│   ├── index.css                     # Entry Tailwind CSS v4, variabel tema & dark mode overrides
│   └── main.jsx                      # Entry point React
├── supabase/
│   ├── schema.sql                    # Skema lengkap tabel, RLS policies, & bucket storage
│   └── seed.sql                      # Data contoh paket awal (kategori Live Cam)
├── .env.example                      # Template environment variables Supabase
├── .gitignore                        # Aturan file yang diabaikan Git
├── .oxlintrc.json                    # Konfigurasi linter Oxlint
├── index.html                        # Template HTML utama
├── package.json                      # Dependensi & skrip NPM
├── package-lock.json                 # Lockfile dependensi
├── vercel.json                       # Rewrite rules SPA untuk Vercel
└── vite.config.js                    # Konfigurasi Vite + Tailwind CSS + alias `@`
```

---

## Peta Rute Aplikasi

### Rute Publik (`MainLayout`)
| Rute | Halaman | Keterangan |
| :--- | :--- | :--- |
| `/` | `Home` | Halaman utama & ringkasan seluruh informasi studio |
| `/services` | `Services` | Daftar layanan produksi multimedia |
| `/price-list` | `PublicPriceList` | Daftar paket & harga dengan filter kategori |
| `/projects` | `Projects` | Galeri foto & video portofolio proyek |
| `/about` | `About` | Profil, visi misi, statistik, dan keunggulan studio |
| `/contact` | `Contact` | Informasi kontak, peta, dan formulir pesan |

### Rute Admin (`AdminLayout` — Memerlukan Login)
| Rute | Halaman | Keterangan |
| :--- | :--- | :--- |
| `/admin/login` | `AdminLogin` | Halaman login admin (Email/Password & OAuth) |
| `/admin` | `AdminDashboard` | Ringkasan statistik konten CMS |
| `/admin/settings` | `AdminSettings` | Pengaturan identitas situs, kontak, warna tema, dan promo |
| `/admin/about` | `AdminAbout` | Pengaturan konten halaman Tentang Kami |
| `/admin/advantages` | `AdminAdvantages` | Manajemen daftar keunggulan studio |
| `/admin/services` | `AdminServices` | Manajemen layanan multimedia |
| `/admin/pricelist` | `AdminPriceList` | Manajemen paket & daftar harga |
| `/admin/projects` | `AdminProjects` | Manajemen galeri foto & video proyek |
| `/admin/clients` | `AdminClients` | Manajemen logo klien |
| `/admin/equipments` | `AdminEquipments` | Manajemen daftar alat rental |
| `/admin/faqs` | `AdminFaqs` | Manajemen tanya jawab (FAQ) |
| `/admin/scheduling` | `AdminScheduling` | Manajemen jadwal & booking slot waktu |
| `/admin/inbox` | `AdminInbox` | Kotak masuk pesan dari form kontak publik |

---

## Database & Storage Supabase

Seluruh konfigurasi database kini disatukan secara rapi di folder [`supabase/`](./supabase):

1. **`supabase/schema.sql`** — Skrip idempoten (aman dijalankan ulang tanpa menghapus data) yang membuat:
   - **11 Tabel Utama:**
     - `site_settings` — Pengaturan global, hero, kontak, peta, tema warna, dan promo
     - `about_page` — Sejarah, visi, misi, foto tim, dan 4 statistik studio
     - `advantages` — Daftar keunggulan layanan
     - `services` — Layanan yang ditawarkan
     - `rental_equipments` — Daftar peralatan sewa
     - `clients` — Logo & nama klien
     - `faqs` — Pertanyaan dan jawaban umum
     - `projects` — Portofolio foto & video proyek
     - `pricelist_items` — Paket harga dan daftar fitur (JSONB)
     - `contact_messages` — Pesan masuk dari pengunjung publik
     - `bookings` — Jadwal booking studio dengan constraint unik `(booking_date, time_slot)`
   - **Row Level Security (RLS):**
     - Pengunjung publik dapat membaca konten katalog (`SELECT`) dan mengirim pesan kontak (`INSERT` pada `contact_messages`).
     - Pengguna admin terautentikasi (`auth.role() = 'authenticated'`) memiliki akses kelola penuh sesuai kebutuhan tiap tabel.
   - **Storage Bucket (`public_assets`):**
     - Bucket publik untuk menyimpan unggahan logo, banner, foto layanan, peralatan, klien, pricelist, dan proyek, dengan kebijakan upload/ubah/hapus khusus admin terautentikasi.

2. **`supabase/seed.sql`** *(opsional)* — Mengisi contoh paket harga awal untuk kategori `Live Cam`.

---

## Instalasi & Menjalankan Lokal

### Prasyarat
- **Node.js** versi 18 atau lebih baru (disarankan LTS / v20+)
- Akun & proyek **Supabase**

### Langkah-langkah

1. **Masuk ke direktori proyek:**
   ```bash
   cd Pricelist.multimedia-CreativeBox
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

   Lalu isi dengan kredensial dari **Supabase Dashboard → Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Setup Database & Storage Supabase:**
   - Buka **SQL Editor** di dashboard Supabase Anda.
   - Jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).
   - *(Opsional)* Jalankan [`supabase/seed.sql`](./supabase/seed.sql) untuk menambahkan contoh data paket `Live Cam`.

5. **Buat Akun Admin:**
   - Buka **Authentication → Users** di dashboard Supabase, lalu buat user admin baru (Email/Password), atau aktifkan provider **Google / GitHub OAuth** pada menu **Authentication → Providers** jika ingin menggunakan login OAuth.

6. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan secara lokal (biasanya di `http://localhost:5173`).

---

## Perintah NPM

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Vite dengan Hot Module Replacement (HMR) |
| `npm run build` | Membangun bundle produksi ke folder `dist/` |
| `npm run lint` | Menjalankan pemeriksaan kualitas kode menggunakan `oxlint` |
| `npm run preview` | Menjalankan pratinjau lokal dari hasil build produksi (`dist/`) |

---

## Deployment (Vercel)

Proyek ini sudah dilengkapi dengan [`vercel.json`](./vercel.json) agar seluruh rute React Router (termasuk `/admin/*` dan `/price-list`) diarahkan ke `index.html`:

1. Hubungkan repositori ke **Vercel** dan atur **Root Directory** ke `Pricelist.multimedia-CreativeBox` (jika repositori berisi folder induk).
2. Tambahkan Environment Variables di Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy dengan build command `npm run build` dan output directory `dist`.
4. Jika menggunakan login OAuth di `/admin/login`, pastikan URL domain produksi Anda sudah ditambahkan ke **Redirect URLs** di **Supabase → Authentication → URL Configuration**.
