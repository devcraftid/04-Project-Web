# Sistem Informasi Karang Taruna

Platform web terpadu untuk portal informasi publik, layanan warga, dan sistem manajemen internal organisasi **Karang Taruna** — mencakup tata kelola keanggotaan, administrasi persuratan, event & perlombaan, transparansi keuangan, patungan/donasi, etalase UMKM warga (BUMKT), inventaris, hingga voting publik.

Dibangun menggunakan **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Radix UI**, dan **Supabase** sebagai backend database, autentikasi berbasis peran (*Role-Based Access Control*), serta penyimpanan media.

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

### 1. Portal Publik
- **Beranda (`/`):** Ringkasan statistik organisasi, agenda kegiatan/lomba terbaru, berita terkini, program kerja unggulan, produk UMKM aktif, sambutan ketua, dan daftar sponsor.
- **Profil Organisasi:** Halaman **Tentang Kami (`/tentang`)**, **Kepengurusan (`/kepengurusan`)**, dan **Program Kerja (`/program-kerja`)**.
- **Publikasi & Kegiatan:**
  - **Berita & Pengumuman (`/informasi`, `/informasi/:id`)** lengkap dengan dukungan SEO dinamis (`useSEO`).
  - **Agenda & Lomba (`/lomba`, `/lomba/:id`)** beserta informasi **Kepanitiaan (`/panitia`)**.
  - **Galeri Foto & Video (`/galeri`)** dan **Dinding Prestasi / Hall of Fame (`/hall-of-fame`)**.
- **Layanan Warga & Transparansi:**
  - **Transparansi Kas (`/transparansi`):** Laporan kas masuk terverifikasi dan kas keluar untuk keterbukaan publik.
  - **Donasi & Patungan (`/patungan`, `/patungan/:id`):** Kampanye penggalangan dana dan konfirmasi kontribusi warga.
  - **Etalase UMKM (`/etalase`):** Katalog produk UMKM lokal / BUMKT.
  - **Voting Publik (`/voting`):** Jajak pendapat dan pemilihan berbasis polling.
  - **Pusat Unduhan (`/dokumen`), Pendaftaran Anggota (`/pendaftaran`), Aspirasi Warga (`/aspirasi`), FAQ (`/faq`), dan Kontak (`/kontak`).**
- **Navigasi & Pengalaman Pengguna:** Pencarian cepat (`Ctrl/Cmd + K`), dukungan **Mode Gelap (*Dark Mode*)**, dan menu responsif mobile.

### 2. Dashboard Internal & Manajemen (`/dashboard`)
Dilindungi oleh autentikasi Supabase (`AuthContext`) dengan pencatatan aktivitas login (`auth_logs`) dan kontrol akses menu per role (`admin`, `ketua`, `wakil_ketua`, `sekretaris`, `bendahara`, `koordinator`, `admin_media`, `admin_umkm`, `pembina`, `panitia`):

- **Dasbor, Analitik & Laporan:** Dasbor utama, ringkasan organisasi, analitik, dashboard event, laporan keuangan, realisasi anggaran, dan ekspor data ke **Excel (`xlsx`)** serta **PDF (`jspdf` & `jspdf-autotable`)**.
- **Organisasi & Keanggotaan:** Profil & AD/ART, struktur & periode kepengurusan, data pembina, data anggota & warga, **KTA Digital dengan QR Code** (`IdCardTemplate`, `react-qr-code`), dan absensi anggota.
- **Program, Event & UMKM:** Program kerja & timeline, manajemen acara/event, katalog lomba, pendaftaran peserta, kepanitiaan, presensi & sertifikat digital, serta pengelolaan BUMKT & produk UMKM.
- **Keuangan & Aset:** Kategori pemasukan/pengeluaran, kas masuk, kas keluar, program patungan & verifikasi kontribusi, proposal/sponsor, transparansi buku kas, inventaris barang, serta peminjaman inventaris.
- **Humas, Administrasi & Sistem:** Berita, pengumuman, galeri, hall of fame, aspirasi & forum pengurus, persuratan, notulen rapat, manajemen pengguna & hak akses, pengaturan web, serta backup & log aktivitas.

---

## Teknologi

| Kategori | Paket / Layanan |
| :--- | :--- |
| **Framework & Bahasa** | React `^19.0.0`, TypeScript `^5.5.3`, Vite `^5.4.1` |
| **Routing & State** | React Router DOM `^6.26.2`, TanStack React Query `^5.59.0` |
| **UI & Styling** | Tailwind CSS `^3.4.12`, Radix UI Primitives, Lucide React `^0.446.0`, `class-variance-authority`, `tailwind-merge` |
| **Form & Validasi** | React Hook Form `^7.53.0`, Zod `^3.23.8`, `@hookform/resolvers` |
| **Visualisasi & Ekspor** | Recharts `^2.12.7`, `jspdf` `^4.2.1`, `jspdf-autotable` `^5.0.8`, `xlsx` `^0.18.5`, `react-qr-code` `^2.2.0` |
| **Notifikasi & HTTP** | React Hot Toast `^2.4.1`, Axios `^1.7.7` |
| **Backend & Database** | Supabase (`@supabase/supabase-js` `^2.45.4`) — Auth, Postgres, RLS, Realtime, Storage |
| **Linter** | ESLint `^9.9.0` (`typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) |

---

## Struktur Folder

```text
KarangTaruna/
├── public/
│   └── logo.png                              # Logo organisasi pada header/layout publik
├── src/
│   ├── components/
│   │   ├── ui/                               # Komponen UI dasar berbasis Radix UI & Tailwind
│   │   └── IdCardTemplate.tsx                # Template cetak KTA Digital anggota
│   ├── context/
│   │   └── AuthContext.tsx                   # State autentikasi, sesi Supabase, & profil role
│   ├── hooks/
│   │   └── useSEO.ts                         # Helper pengaturan metadata SEO per halaman
│   ├── layouts/
│   │   ├── DashboardLayout.tsx               # Sidebar berbasis role & shell dashboard admin
│   │   └── PublicLayout.tsx                  # Header navigasi, pencarian, dark mode, & footer publik
│   ├── lib/
│   │   ├── exportUtils.ts                    # Utilitas ekspor laporan ke Excel & PDF
│   │   ├── supabase.ts                       # Inisialisasi client Supabase
│   │   ├── utils.ts                          # Helper className (`cn`)
│   │   └── validations.ts                    # Skema validasi Zod untuk form
│   ├── pages/
│   │   ├── auth/Login.tsx                    # Halaman login pengurus/admin + logging auth
│   │   ├── dashboard/                        # Modul halaman internal per domain
│   │   │   ├── acara/                        # Panitia, presensi, sertifikat acara
│   │   │   ├── administrasi/                 # Notulen rapat & dokumen
│   │   │   ├── analitik/                     # Dashboard analitik
│   │   │   ├── anggota/                      # Data anggota, kepengurusan, KTA, absensi
│   │   │   ├── berita/                       # Manajemen berita & artikel
│   │   │   ├── bumkt/                        # Manajemen unit usaha BUMKT
│   │   │   ├── events/                       # Manajemen acara & dashboard event
│   │   │   ├── galeri/                       # Manajemen galeri foto/video
│   │   │   ├── hall-of-fame/                 # Manajemen daftar prestasi
│   │   │   ├── inventaris/                   # Manajemen barang & peminjaman inventaris
│   │   │   ├── kas-keluar/                   # Pencatatan pengeluaran kas
│   │   │   ├── kas-masuk/                    # Pencatatan pemasukan kas
│   │   │   ├── kategori-pemasukan/           # Master kategori pemasukan
│   │   │   ├── kategori-pengeluaran/         # Master kategori pengeluaran
│   │   │   ├── laporan/                      # Laporan keuangan & ekspor
│   │   │   ├── lomba/                        # Manajemen katalog lomba
│   │   │   ├── organisasi/                   # Profil, struktur periode, & pembina
│   │   │   ├── patungan/                     # Kampanye donasi & verifikasi kontribusi
│   │   │   ├── pendaftaran/                  # Manajemen pendaftaran peserta
│   │   │   ├── pengaturan/                   # Pengaturan web, akses, & sistem
│   │   │   ├── pengumuman/                   # Manajemen pengumuman
│   │   │   ├── proker/                       # Program kerja & timeline
│   │   │   ├── proposals/                    # Manajemen proposal & sponsor
│   │   │   ├── publikasi/                    # Aspirasi warga & forum pengurus
│   │   │   ├── ringkasan/                    # Ringkasan eksekutif organisasi
│   │   │   ├── surat/                        # Persuratan masuk & keluar
│   │   │   ├── transparansi/                 # Pengelolaan transparansi & realisasi anggaran
│   │   │   ├── umkm/                         # Produk UMKM & laporan penjualan
│   │   │   ├── users/                        # Manajemen akun pengguna & log aktivitas
│   │   │   ├── voting/                       # Manajemen polling & voting
│   │   │   ├── warga/                        # Data warga / kepala keluarga
│   │   │   ├── DashboardHome.tsx             # Halaman utama dashboard
│   │   │   └── UnderConstruction.tsx         # Fallback modul dalam pengembangan
│   │   └── public/                           # Seluruh halaman yang dapat diakses publik
│   ├── routes/
│   │   └── index.tsx                         # Konfigurasi React Router (Publik & Dashboard)
│   ├── services/                             # Layer service query API Supabase per entitas
│   ├── types/
│   │   └── index.ts                          # Definisi tipe TypeScript bersama
│   ├── App.tsx                               # Root component (QueryClientProvider + AuthProvider)
│   ├── index.css                             # Tailwind CSS & design tokens
│   ├── main.tsx                              # Entry point aplikasi
│   └── vite-env.d.ts                         # Type declarations Vite
├── supabase/
│   ├── base_schema.sql                       # Skema inti tabel, enum, trigger, RLS, & storage buckets
│   ├── migrations/                           # Skrip migrasi bertahap terurut (`01_` s.d. `21_`)
│   └── seeds/
│       └── seed_lomba.sql                    # Contoh data lomba 17 Agustus (opsional)
├── .env.example                              # Template environment variables Supabase
├── .gitignore                                # Aturan file yang diabaikan Git
├── index.html                                # Template HTML utama
├── package.json                              # Dependensi & skrip NPM
├── package-lock.json                         # Lockfile dependensi
├── postcss.config.cjs                        # Konfigurasi PostCSS
├── tailwind.config.cjs                       # Konfigurasi tema Tailwind CSS
├── tsconfig.json                             # Konfigurasi root TypeScript
├── tsconfig.app.json                         # Konfigurasi TypeScript aplikasi
├── tsconfig.node.json                        # Konfigurasi TypeScript Node/Vite
├── vercel.json                               # Rewrite rules SPA untuk Vercel
└── vite.config.ts                            # Konfigurasi Vite & path alias `@/`
```

---

## Peta Rute Aplikasi

### Rute Publik (`PublicLayout`)
- `/` — Beranda utama
- `/tentang`, `/kepengurusan`, `/program-kerja` — Profil, struktur pengurus, & program kerja
- `/informasi`, `/informasi/:id` — Berita & detail berita
- `/lomba`, `/lomba/:id`, `/panitia` — Agenda, lomba, detail acara, & susunan panitia
- `/galeri`, `/hall-of-fame` — Galeri dokumentasi & dinding prestasi
- `/transparansi`, `/dokumen` — Transparansi kas & pusat unduhan dokumen
- `/etalase`, `/patungan`, `/patungan/:id` — Etalase UMKM & program donasi/patungan
- `/voting`, `/pendaftaran`, `/aspirasi`, `/faq`, `/kontak` — Voting publik, pendaftaran, aspirasi, FAQ, & kontak
- `/login` — Halaman login admin/pengurus

### Rute Dashboard (`DashboardLayout` — Memerlukan Login)
- `/dashboard`, `/dashboard/ringkasan`, `/dashboard/analitik` — Ringkasan & analitik
- `/dashboard/organisasi/*`, `/dashboard/anggota/*`, `/dashboard/warga` — Organisasi, anggota, KTA, absensi, & data warga
- `/dashboard/proker/*`, `/dashboard/events/*`, `/dashboard/lomba`, `/dashboard/pendaftaran`, `/dashboard/acara/*` — Program kerja, event, lomba, & kepanitiaan
- `/dashboard/kas-masuk`, `/dashboard/kas-keluar`, `/dashboard/kategori-pemasukan`, `/dashboard/kategori-pengeluaran`, `/dashboard/laporan/*`, `/dashboard/patungan/*`, `/dashboard/transparansi/*`, `/dashboard/proposals` — Keuangan, laporan, patungan, & sponsor
- `/dashboard/inventaris/*`, `/dashboard/surat`, `/dashboard/administrasi/*` — Inventaris, persuratan, rapat, & dokumen
- `/dashboard/bumkt`, `/dashboard/umkm/*` — Unit usaha & UMKM warga
- `/dashboard/berita`, `/dashboard/pengumuman`, `/dashboard/galeri`, `/dashboard/hall-of-fame`, `/dashboard/publikasi/*`, `/dashboard/voting` — Publikasi, aspirasi, forum, & polling
- `/dashboard/users/*`, `/dashboard/pengaturan/*` — Manajemen user, log aktivitas, pengaturan web, akses, & sistem

---

## Database & Storage Supabase

Skrip SQL di folder [`supabase/`](./supabase) disusun secara berurutan agar mudah di-setup dari nol:

1. **Jalankan [`supabase/base_schema.sql`](./supabase/base_schema.sql)** di **SQL Editor** Supabase untuk membuat:
   - Enum tipe (`user_role`, `competition_status`, `registration_status`, `transaction_status`, `patungan_status`, `letter_type`, `inventory_condition`, `loan_status`, `proker_status`, `attendance_status`, `poll_status`)
   - Trigger otomatis `on_auth_user_created` untuk membuat profil pengguna baru di `public.profiles`
   - Tabel inti aplikasi beserta kebijakan **Row Level Security (RLS)**
   - **12 Storage Buckets:** `avatars`, `gallery`, `news`, `transfer`, `nota`, `proposal`, `lpj`, `patungan`, `letters`, `inventory`, `bumkt`, `voting`
2. **Jalankan skrip di [`supabase/migrations/`](./supabase/migrations) secara berurutan (`01_` sampai `21_`):**
   - `01`–`05`: Tabel `events`, `households`, `household_dues`, `proposals`, `audit_logs`, `hall_of_fame`, `sponsors`, ekstensi profil anggota, voting publik, dan bucket `pendaftaran` & `proposals`.
   - `06`–`21`: Pembaruan bertahap Fase 2–17 (organisasi, persuratan, kepanitiaan, aspirasi, FAQ, `site_settings`, forum, relasi lomba-event, sinkronisasi role panitia, profil organisasi, UMKM & penjualan, serta `auth_logs`).
3. *(Opsional)* Jalankan [`supabase/seeds/seed_lomba.sql`](./supabase/seeds/seed_lomba.sql) jika membutuhkan contoh data lomba 17 Agustus.

---

## Instalasi & Menjalankan Lokal

### Prasyarat
- **Node.js** versi 18 atau lebih baru (disarankan LTS / v20+)
- Akun & proyek **Supabase**

### Langkah-langkah

1. **Masuk ke direktori proyek:**
   ```bash
   cd KarangTaruna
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

4. **Setup Database & Akun Admin:**
   - Jalankan `supabase/base_schema.sql` dan file migrasi di `supabase/migrations/` pada **SQL Editor** Supabase.
   - Buat akun di **Authentication → Users**, lalu pastikan baris user tersebut pada tabel `public.profiles` memiliki `role = 'admin'` untuk mengakses penuh panel `/dashboard`.

5. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan di `http://localhost:5173`.

---

## Perintah NPM

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Vite dengan HMR |
| `npm run build` | Melakukan type-check TypeScript (`tsc -b`) dan build produksi (`vite build`) ke `dist/` |
| `npm run lint` | Menjalankan pemeriksaan ESLint pada seluruh proyek |
| `npm run preview` | Menjalankan pratinjau lokal dari hasil build `dist/` |

---

## Deployment (Vercel)

Proyek ini sudah menyertakan [`vercel.json`](./vercel.json) untuk mendukung SPA routing React Router:

1. Hubungkan repositori ke **Vercel** dan atur **Root Directory** ke `KarangTaruna` (jika repositori berisi folder induk).
2. Tambahkan Environment Variables di Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Gunakan build command `npm run build` dan output directory `dist`.
