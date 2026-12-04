# Waroeng RCM Kang Abuy

Sistem Informasi Pemesanan Makanan (Dine-in QR Code & Takeaway) dan Pengelolaan Transaksi Kasir Berbasis Web untuk **Waroeng RCM Kang Abuy** (Cisauk, Kabupaten Tangerang).

---

## Fitur Utama

### 1. Halaman Publik (Pelanggan — Tanpa Login)
- **Beranda (`/`)**: Hero carousel, info jam operasional & lokasi, status **Ketersediaan Meja Saat Ini** secara *real-time*, menu terfavorit, kategori menu, dan CTA pemesanan.
- **Daftar Menu (`/menu` & `/menu/:id`)**: Pencarian menu, filter kategori *sticky*, status stok real-time (`Stok: X` / `Habis`), detail menu dengan catatan khusus, serta deteksi & validasi otomatis **QR Code Meja** (`?meja=<qr_token>`).
- **Keranjang & Checkout (`/keranjang`, `/checkout`)**: Mendukung **Dine-in** (otomatis dari QR meja) dan **Takeaway**, serta pilihan pembayaran **Tunai di Kasir** atau **QRIS dengan Unggah Bukti Transfer**.
- **Lacak Status Pesanan (`/status-pesanan`)**: Pemantauan status pesanan dan pembayaran secara otomatis menggunakan nomor pesanan (`RCM-...`).
- **Tentang Kami (`/tentang-kami`)**: Profil warung, alamat, jam operasional, tautan WhatsApp, dan peta Google Maps.

### 2. Panel Admin / Kasir (Terproteksi Supabase Auth + Role `admin`)
- **Dashboard (`/admin`)**: Statistik penjualan hari ini, total pendapatan, jumlah transaksi, grafik penjualan 7 hari (*Recharts*), menu terlaris, dan pesanan terbaru.
- **Operasional & Kasir**:
  - **Kelola Pesanan (`/admin/pesanan`)**: Daftar pesanan *real-time* (Supabase Realtime), ubah status pesanan, lihat bukti transfer QRIS, dan rincian item.
  - **Tiket Dapur (`/admin/dapur`)**: Antrean pesanan aktif khusus dapur lengkap dengan tombol **Cetak Tiket Dapur** (tanpa harga, menonjolkan jumlah & catatan).
  - **Kasir POS Offline (`/admin/pos`)**: Input pesanan pelanggan *walk-in* tanpa HP (*Dine-in* pilih meja dari dropdown atau *Takeaway*).
  - **Kasir & Transaksi (`/admin/kasir`)**: Verifikasi bukti QRIS / pembayaran tunai, hitung kembalian otomatis, cegah pembayaran ganda, dan **Cetak Struk**.
  - **Laci Kas (`/admin/laci-kas`)**: Buka shift (modal awal), catat kas masuk (`+`) / kas keluar (`-`), pantau saldo laci vs non-tunai (QRIS/Transfer), dan tutup kasir dengan hitung selisih fisik (`+ / -`).
- **Katalog & Meja**:
  - **Kelola Menu (`/admin/menu`)**: CRUD menu, atur harga & stok porsi, status rekomendasi (`★ Best`), dan unggah foto ke Supabase Storage.
  - **Stok Menu (`/admin/stok`)**: Pemantauan stok menipis/habis dan tambah stok cepat (`+10`, `+25`, `Set Habis`).
  - **Kelola Kategori (`/admin/kategori`)**: CRUD kategori menu beserta jumlah menu per kategori dan preset kategori standar.
  - **Meja & QR Code (`/admin/meja`)**: CRUD meja, status meja otomatis menjadi *Terisi* saat ada pesanan *Dine-in*, tombol **Done (Kosongkan Meja)**, generate QR Code unik, unduh PNG, dan cetak kartu QR.
- **Laporan & Sistem**:
  - **Laporan Penjualan (`/admin/laporan`)**: Filter harian/mingguan/bulanan/kustom (hanya transaksi lunas), cetak laporan, ekspor **PDF**, dan ekspor **Excel (`.xlsx`)** per kolom.
  - **Log Audit (`/admin/audit`)**: Catatan otomatis (*append-only*) seluruh perubahan data menu, kategori, meja, pesanan, pembayaran, dan laci kas.
  - **Profil & Akun (`/admin/profil`)**: Ubah nama lengkap admin dan password akun.

---

## Teknologi yang Digunakan

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, React Router DOM, Lucide React, Recharts
- **Validasi & Utilitas**: React Hook Form, Zod, `qrcode.react`, `jspdf` + `jspdf-autotable`, `xlsx` (SheetJS)
- **Backend & Database**: Supabase (PostgreSQL, Row Level Security, Database Functions/RPC, Authentication, Storage, Realtime)

---

## Struktur Folder Proyek

```text
waroeng-rcm/
├── public/
│   └── images/
│       ├── logo.png
│       └── banners/
├── src/
│   ├── components/
│   │   ├── common/          # ProtectedRoute
│   │   ├── layout/          # Navbar, Footer
│   │   ├── menu/            # ProductCard
│   │   └── orders/          # ReceiptModal, KitchenTicketModal, PosOrderModal
│   ├── contexts/            # AuthContext, CartContext
│   ├── hooks/               # useSupabaseRealtime
│   ├── layouts/             # PublicLayout, AdminLayout
│   ├── lib/                 # supabase.js
│   ├── pages/
│   │   ├── admin/           # Dashboard, Orders, Kitchen, Pos, Cashier, CashDrawer,
│   │   │                    # Products, Stock, Categories, Tables, Reports, AuditLog, Profile
│   │   └── public/          # Home, Menu, MenuDetail, Cart, Checkout, OrderStatus, About
│   ├── routes/              # AppRoutes.jsx
│   ├── services/            # menuService, tableService, orderService, auditService, cashDrawerService
│   ├── styles/              # index.css
│   └── utils/               # formatters.js
├── supabase/
│   └── migrations/          # 001_initial_schema.sql s/d 012_product_stock.sql
├── .env.example
├── DOKUMENTASI_PROYEK.md
├── package.json
└── vite.config.js
```

---

## Panduan Instalasi & Konfigurasi

### 1. Persiapan Database Supabase
1. Buat project baru di [Supabase](https://supabase.com/) (mis. `db_waroeng_rcm`).
2. Buka **SQL Editor** dan jalankan seluruh file di `supabase/migrations/` secara berurutan:
   1. `001_initial_schema.sql`
   2. `002_rls_policies.sql`
   3. `003_grant_table_privileges.sql`
   4. `004_audit_logs.sql`
   5. `005_enable_realtime_all.sql`
   6. `006_seed_sample_menu.sql` *(opsional: mengisi 5 kategori & 25 menu contoh)*
   7. `007_qris_payment_proof.sql`
   8. `008_admin_pos_order.sql`
   9. `009_auto_table_status.sql`
   10. `010_public_table_status.sql`
   11. `011_cash_drawer_shifts.sql`
   12. `012_product_stock.sql`
3. Buat akun Admin pertama di **Authentication > Users** (Add User), lalu daftarkan UUID user tersebut ke tabel `public.profiles`:
   ```sql
   INSERT INTO public.profiles (id, full_name, role)
   VALUES ('UUID-USER-DARI-AUTH', 'Kang Abuy', 'admin');
   ```

### 2. Konfigurasi Frontend
1. Salin `.env.example` menjadi `.env` di dalam folder `waroeng-rcm/`:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
   ```
   *(Jangan pernah meletakkan `service_role` key di frontend).*
2. Instal dependensi dan jalankan aplikasi:
   ```bash
   cd waroeng-rcm
   npm install
   npm run dev
   ```
   *(Di PowerShell Windows jika eksekusi `npm.ps1` diblokir, gunakan `npm.cmd install` dan `npm.cmd run dev`).*

3. Akses aplikasi:
   - **Halaman Pelanggan**: `http://localhost:5173`
   - **Portal Admin / Kasir**: `http://localhost:5173/admin/login`

### 3. Build Produksi
```bash
npm run build
```
