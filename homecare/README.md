# HomeCare — Pijat Profesional Bersertifikat

Website landing page & pemesanan langsung ke WhatsApp untuk layanan pijat pribadi **HomeCare — Pijat Profesional Bersertifikat**. Didesain dengan tampilan mewah *Dark Obsidian & Gold* yang ringkas, responsif, dan sangat mudah digunakan pelanggan tanpa perlu login.

---

## Teknologi yang Digunakan

- **Frontend**: React 19 (Vite), JavaScript, Tailwind CSS v4, React Router DOM, Lucide React, Framer Motion, React Hot Toast
- **Backend Data**: Supabase (PostgreSQL Database, Storage, Realtime `postgres_changes`)
- **Deployment**: Vercel (`vercel.json` SPA rewrites)

---

## Fitur Utama

- **Beranda (`/`)**: Hero fullscreen dengan tombol **Atur Jadwal via WhatsApp**, Trust Bar, katalog layanan & tarif transparan, keunggulan terapis, profil terapis bersertifikat, 3 langkah mudah pemesanan, area layanan, galeri, testimoni, dan FAQ.
- **Layanan & Tarif (`/layanan` & `/layanan/:slug`)**: Katalog layanan dikelompokkan rapi per jenis pijat dengan pilihan durasi & harga serta tombol **Pesan via WhatsApp**.
- **Pemesanan via WhatsApp (`/booking`)**: Formulir singkat tanpa login yang dilengkapi fitur **Nyalakan & Ambil Lokasi GPS** serta **Patokan Tempat** untuk layanan *Home Service*, lalu langsung mengirim format pesanan lengkap ke WhatsApp (`6287760574835`).
- **Tentang Saya (`/tentang`)**: Foto pemilik beserta sertifikat, Visi & Misi pelayanan.
- **Galeri (`/galeri`)**: Dokumentasi suasana & perlengkapan dengan fitur lightbox.
- **Testimoni (`/testimoni`)**: Menampilkan ulasan pelanggan & tombol kirim ulasan via WhatsApp.
- **Kontak (`/kontak`)**: Informasi WhatsApp (`+6287760574835 / 085133841771`), jam operasional (`09:00 – 21:00 WIB`), area layanan (`Jakarta Selatan, Jakarta barat, Tangerang, tangerang selatan`), alamat (`Tangerang Selatan — PPHV+5MF Pondok Betung`), dan Google Maps interaktif.

---

## Struktur Folder Proyek

```text
├── public/
│   ├── favicon.svg
│   └── images/
│       └── owner-photo.jpg
├── src/
│   ├── components/
│   │   ├── common/          # BrandLogo, EmptyState, LoadingSpinner
│   │   └── public/          # Navbar, Footer, ServiceCatalogCard
│   ├── hooks/               # useSettings, useRealtimeTable
│   ├── layouts/             # PublicLayout
│   ├── lib/                 # supabase.js
│   ├── pages/
│   │   └── public/          # Home, Services, ServiceDetail, About, Gallery, Testimonials, Booking, Contact
│   ├── routes/              # AppRoutes.jsx
│   ├── services/            # api.js
│   ├── utils/               # formatters.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── supabase/
│   ├── migrations/
│   └── setup_all.sql
├── .env.example
├── vercel.json
└── README.md
```

---

## Panduan Instalasi & Deployment ke Vercel

### 1. Instalasi Lokal
```bash
npm install
cp .env.example .env
```
Isi `.env` dengan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari proyek Supabase Anda, lalu jalankan:
```bash
npm run dev
```

### 2. Build Produksi
```bash
npm run build
```

### 3. Deployment ke Vercel
1. Push repository ke GitHub.
2. Masuk ke [Vercel](https://vercel.com) → **Add New Project** → pilih repository `homecare`.
3. Tambahkan **Environment Variables**: `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
4. Klik **Deploy**.
