# Waringin Store

Platform e-commerce dan marketplace multi-vendor berbasis web untuk **Waringin Store** — mendukung tiga peran pengguna (**Customer**, **Seller**, dan **Admin**) dengan katalog produk fisik/digital/jasa, keranjang belanja persisten, checkout lengkap dengan metode pembayaran bank/QRIS, manajemen toko seller, serta panel administrasi sistem.

Dibangun dengan **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, dan **Supabase** sebagai backend database, autentikasi, serta otorisasi berbasis Row Level Security (RLS).

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi](#teknologi)
- [Struktur Folder](#struktur-folder)
- [Peta Rute Aplikasi](#peta-rute-aplikasi)
- [Database Supabase](#database-supabase)
- [Instalasi & Menjalankan Lokal](#instalasi--menjalankan-lokal)
- [Perintah NPM](#perintah-npm)
- [Deployment (Vercel)](#deployment-vercel)

---

## Fitur Utama

### 1. Halaman Publik & Pelanggan
- **Beranda (`/`):** Katalog produk aktif, filter/navigasi kategori dengan ikon khusus (`public/category-icons/`), tampilan diskon, serta pencarian produk.
- **Detail Produk (`/product/:slug`):** Informasi harga, diskon, stok, jenis produk (`physical`, `digital`, `service`), galeri gambar, tombol tambah ke keranjang, dan *wishlist*.
- **Profil Toko (`/shop/:slug`):** Halaman etalase toko milik seller beserta daftar produk aktifnya.
- **Keranjang & Checkout (`/cart`, `/checkout`, `/checkout/success`):** Keranjang belanja persisten (`localStorage` via `CartContext`), pengelolaan alamat pengiriman (`user_addresses`), pemilihan metode pembayaran (Transfer Bank / QRIS dari `site_settings`), pengurangan stok, dan konfirmasi pesanan berhasil.
- **Profil Akun (`/profile`):** Riwayat pesanan, daftar *wishlist*, dan manajemen alamat pengiriman.
- **Autentikasi (`/login`, `/register`):** Registrasi dan login pengguna terintegrasi dengan Supabase Auth & tabel `profiles`.
- **Halaman Informasi:** Pusat bantuan (`/help`), metode pembayaran (`/help/payment`), pengiriman (`/help/shipping`), retur (`/help/returns`), garansi (`/help/warranty`), kontak (`/contact`), tentang kami (`/about`), karir (`/careers`), kebijakan privasi (`/privacy`), syarat & ketentuan (`/terms`), dan blog (`/blog`).

### 2. Panel Penjual (`/seller`)
Dilindungi oleh `ProtectedRoute` dan `RoleRoute` (`seller`, `admin`):
- **Setup Toko (`/seller/setup`):** Pendaftaran profil toko baru bagi pengguna yang baru bergabung sebagai penjual.
- **Ringkasan (`/seller`):** Statistik penjualan, pesanan, dan jumlah produk toko.
- **Manajemen Produk (`/seller/products`, `/seller/products/new`, `/seller/products/edit/:id`):** CRUD produk (`physical`, `digital`, `service`), pengaturan harga, diskon, stok, status (`active`, `draft`, `archived`), dan gambar produk (`product_images`).
- **Manajemen Pesanan (`/seller/orders`) & Keuangan (`/seller/finance`):** Pantau dan perbarui status pesanan toko (`pending`, `paid`, `shipped`, `completed`, `cancelled`) serta ringkasan pendapatan.
- **Pengaturan Toko (`/seller/settings`):** Ubah nama, deskripsi, dan logo toko.

### 3. Panel Admin (`/admin`)
Dilindungi oleh `ProtectedRoute` dan `RoleRoute` (`admin`):
- **Ringkasan Platform (`/admin`):** Statistik total pengguna, toko, dan produk di seluruh platform.
- **Manajemen Pengguna (`/admin/users`):** Pengelolaan daftar akun dan peran pengguna (`admin`, `seller`, `customer`).
- **Manajemen Toko (`/admin/shops`):** Verifikasi dan pengelolaan toko yang terdaftar.
- **Manajemen Kategori (`/admin/categories`):** CRUD kategori produk dan slug ikon.
- **Pengaturan Sistem (`/admin/settings`):** Pengaturan informasi rekening bank dan gambar QRIS pembayaran utama (`site_settings`).

---

## Teknologi

| Kategori | Paket / Layanan |
| :--- | :--- |
| **Framework & Bahasa** | React `^19.2.7`, TypeScript `~6.0.2`, Vite `^8.1.1`, `@vitejs/plugin-react` `^6.0.3` |
| **Routing & State** | React Router DOM `^7.18.1`, React Context (`AuthContext`, `CartContext`) |
| **Styling & Ikon** | Tailwind CSS `^4.3.2` (`@tailwindcss/vite`), Lucide React `^1.23.0` |
| **Backend & Database** | Supabase (`@supabase/supabase-js` `^2.110.1`) — Auth, Postgres, RLS |
| **Linter** | Oxlint `^1.71.0` |
| **Hosting** | Vercel (SPA rewrite rules di `vercel.json`) |

---

## Struktur Folder

```text
Waringin-Store/
├── public/
│   ├── category-icons/             # 11 ikon kategori produk (aksesoris, elektronik, pakaian, dll.)
│   └── logo.png                    # Logo utama Waringin Store & favicon
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── ProtectedRoute.tsx  # Guard rute wajib login
│   │   │   └── RoleRoute.tsx       # Guard rute berbasis role (admin / seller)
│   │   └── layout/
│   │       ├── Footer.tsx          # Footer utama dengan tautan halaman informasi
│   │       └── Navbar.tsx          # Header navigasi, pencarian, & indikator keranjang
│   ├── context/
│   │   ├── AuthContext.tsx         # Sesi Supabase Auth & profil role pengguna
│   │   └── CartContext.tsx         # State keranjang belanja (tersimpan di localStorage)
│   ├── lib/
│   │   └── supabaseClient.ts       # Inisialisasi client Supabase
│   ├── pages/
│   │   ├── admin/                  # Halaman Panel Admin (Overview, Users, Shops, Categories, Settings)
│   │   ├── auth/                   # Halaman Login & Register
│   │   ├── customer/               # Halaman ProductDetail, ShopDetail, Cart, Checkout, Profile
│   │   ├── info/                   # 11 halaman informasi statis (About, Help, Privacy, dll.)
│   │   ├── seller/                 # Halaman Panel Seller (Setup, Overview, Products, Orders, Finance, Settings)
│   │   └── Home.tsx                # Halaman utama katalog marketplace
│   ├── App.tsx                     # Konfigurasi seluruh rute aplikasi
│   ├── index.css                   # Entry Tailwind CSS v4
│   └── main.tsx                    # Entry point React
├── supabase/
│   └── schema.sql                  # Skema lengkap 10 tabel & kebijakan RLS Supabase
├── .env.example                    # Template environment variables Supabase
├── .gitignore                      # Aturan file yang diabaikan Git
├── .oxlintrc.json                  # Konfigurasi linter Oxlint
├── index.html                      # Template HTML utama
├── package.json                    # Dependensi & skrip NPM
├── package-lock.json               # Lockfile dependensi
├── tsconfig.json                   # Konfigurasi root TypeScript
├── tsconfig.app.json               # Konfigurasi TypeScript aplikasi
├── tsconfig.node.json              # Konfigurasi TypeScript Node/Vite
├── vercel.json                     # Rewrite rules SPA untuk Vercel
└── vite.config.ts                  # Konfigurasi Vite + React + Tailwind CSS
```

---

## Peta Rute Aplikasi

| Kategori | Rute |
| :--- | :--- |
| **Publik** | `/`, `/login`, `/register`, `/product/:slug`, `/shop/:slug`, `/cart`, `/checkout/success` |
| **Informasi** | `/help`, `/help/payment`, `/help/shipping`, `/help/returns`, `/help/warranty`, `/contact`, `/about`, `/careers`, `/privacy`, `/terms`, `/blog` |
| **Pelanggan (Login)** | `/profile`, `/profile/notifications`, `/checkout` |
| **Penjual (`seller` / `admin`)** | `/seller/setup`, `/seller`, `/seller/products`, `/seller/products/new`, `/seller/products/edit/:id`, `/seller/orders`, `/seller/finance`, `/seller/settings` |
| **Admin (`admin`)** | `/admin`, `/admin/users`, `/admin/shops`, `/admin/categories`, `/admin/settings` |

---

## Database Supabase

Skema lengkap tersedia pada [`supabase/schema.sql`](./supabase/schema.sql) dan mencakup **10 tabel** dengan **Row Level Security (RLS)**:

| Tabel | Fungsi |
| :--- | :--- |
| `profiles` | Profil pengguna dan peran (`admin`, `seller`, `customer`) terhubung ke `auth.users` |
| `shops` | Data toko milik penjual beserta status verifikasi |
| `categories` | Kategori dan subkategori produk (`parent_id`, `slug`) |
| `products` | Katalog produk fisik, digital, dan jasa beserta harga, diskon, stok, & status |
| `product_images` | Daftar URL gambar untuk tiap produk |
| `orders` | Transaksi pesanan pelanggan per toko |
| `order_items` | Detail item produk dalam setiap pesanan |
| `wishlists` | Daftar produk favorit pelanggan |
| `user_addresses` | Buku alamat pengiriman milik pelanggan |
| `site_settings` | Pengaturan informasi rekening bank dan QRIS pembayaran admin |

---

## Instalasi & Menjalankan Lokal

### Prasyarat
- **Node.js** versi 18 atau lebih baru (disarankan LTS / v20+)
- Akun & proyek **Supabase**

### Langkah-langkah

1. **Masuk ke direktori proyek:**
   ```bash
   cd Waringin-Store
   ```

2. **Install dependensi:**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables:**
   Salin `.env.example` menjadi `.env` (atau `.env.local`):
   ```bash
   cp .env.example .env
   ```
   *(Di PowerShell Windows: `Copy-Item .env.example .env`)*

   Isi kredensial dari **Supabase Dashboard → Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Setup Database Supabase:**
   - Buka **SQL Editor** pada dashboard Supabase Anda.
   - Jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).
   - Untuk membuat akun admin pertama, registrasi akun melalui `/register` lalu ubah kolom `role` pada tabel `public.profiles` menjadi `'admin'` melalui **Table Editor** Supabase.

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
| `npm run build` | Melakukan type-check TypeScript (`tsc -b`) dan build produksi (`vite build`) ke `dist/` |
| `npm run lint` | Menjalankan pemeriksaan kode menggunakan `oxlint` |
| `npm run preview` | Menjalankan pratinjau lokal hasil build `dist/` |

---

## Deployment (Vercel)

Proyek ini sudah menyertakan [`vercel.json`](./vercel.json) agar seluruh rute React Router diarahkan ke `index.html`:

1. Hubungkan repositori ke **Vercel** dan atur **Root Directory** ke `Waringin-Store` (jika repositori berisi folder induk).
2. Tambahkan Environment Variables di Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy dengan build command `npm run build` dan output directory `dist`.
