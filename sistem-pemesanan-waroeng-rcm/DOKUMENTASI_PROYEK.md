# Dokumentasi Proyek — Sistem Informasi Pemesanan & Kasir Waroeng RCM Kang Abuy

## 1. Profil & Latar Belakang Proyek
**Waroeng RCM Kang Abuy** adalah usaha kuliner Nusantara yang berlokasi di **Cisauk, Kabupaten Tangerang**. Website ini dibangun untuk mendigitalisasi proses pemesanan pelanggan (*Dine-in* melalui QR Code meja dan *Takeaway*) serta pengelolaan operasional kasir, dapur, stok menu, laci kas, dan laporan penjualan harian secara terintegrasi dengan **Supabase**.

---

## 2. Role Pengguna
Sistem dirancang dengan tepat dua role agar operasional warung tetap sederhana dan aman:
1. **Publik (Pelanggan)** — Tanpa login: melihat menu & ketersediaan meja, memesan lewat QR Code meja atau Takeaway, memilih bayar Tunai atau QRIS (dengan unggah bukti transfer), serta melacak status pesanan.
2. **Admin (Kasir)** — Wajib login (Supabase Auth + verifikasi tabel `profiles`): mengelola pesanan secara *real-time*, mencetak tiket dapur, mencatat pesanan offline (POS), memproses pembayaran & mencetak struk, melakukan buka/tutup laci kas, mengelola menu, stok, kategori, meja/QR Code, mengekspor laporan penjualan, dan memantau log audit.

---

## 3. Arsitektur Keamanan & Integritas Data
Seluruh logika kritis divalidasi di sisi server PostgreSQL (Supabase), bukan hanya di React:
- **Row Level Security (RLS)** aktif pada seluruh tabel. Publik hanya dapat membaca katalog menu dan kategori; data pelanggan, pesanan, transaksi, dan log audit terlindungi dari akses publik langsung.
- **Perhitungan Harga & Stok Sisi Server**: Fungsi RPC `create_customer_order` dan `create_admin_pos_order` (`SECURITY DEFINER`) mengambil harga asli dari tabel `products`, memvalidasi & mengunci baris stok (`FOR UPDATE`), lalu mengurangi stok secara atomik.
- **Snapshot Transaksi**: Tabel `order_items` menyimpan salinan `product_name` dan `price` saat transaksi terjadi, sehingga perubahan harga menu di kemudian hari tidak mengubah riwayat laporan penjualan.
- **Anti Pembayaran Ganda**: Fungsi RPC `process_order_payment` mengunci baris `orders` (`FOR UPDATE`) dan dilindungi unique partial index `uq_payments_order_paid` pada tabel `payments`.
- **Audit Trail (*Append-Only*)**: Tabel `audit_logs` diisi otomatis oleh trigger PostgreSQL `log_audit_event()` pada tabel `products`, `categories`, `tables`, `orders`, `payments`, `cash_shifts`, dan `cash_movements`.
- **Storage Buckets**:
  - `products`: Foto menu (publik hanya baca, admin tulis/hapus).
  - `payment-proofs`: Bukti transfer QRIS pelanggan (pelanggan unggah saat checkout, admin lihat & verifikasi).

---

## 4. Rancangan Database (`db_waroeng_rcm`)

| No | Tabel | Fungsi Utama |
|---|---|---|
| 1 | `profiles` | Menyimpan nama & role `admin` yang terhubung ke `auth.users` |
| 2 | `categories` | Kategori menu makanan & minuman |
| 3 | `products` | Daftar menu, harga, foto, ketersediaan, rekomendasi, dan `stock` |
| 4 | `tables` | Daftar meja warung, `qr_token` unik, dan status (`available`/`occupied`/`inactive`) |
| 5 | `orders` | Header pesanan pelanggan (`dine_in`/`takeaway`), status pesanan, pembayaran, & bukti QRIS |
| 6 | `order_items` | Rincian item pesanan beserta snapshot nama & harga |
| 7 | `payments` | Catatan transaksi lunas (`tunai`/`transfer`/`qris`), nominal bayar, & kembalian |
| 8 | `audit_logs` | Log jejak perubahan data otomatis oleh trigger database |
| 9 | `cash_shifts` | Sesi buka/tutup laci kas (modal awal, omzet per metode, saldo seharusnya, fisik, selisih) |
| 10 | `cash_movements` | Catatan kas masuk (`+`) dan kas keluar (`-`) selama shift berjalan |

---

## 5. Alur Operasional Utama

### A. Alur Dine-in (QR Code Meja)
1. Pelanggan scan QR Code di meja (`/menu?meja=<qr_token>`).
2. Sistem memvalidasi `qr_token` ke Supabase melalui RPC `validate_table_qr`.
3. Pelanggan memilih menu, mengisi data checkout (Tunai / QRIS + bukti transfer), lalu konfirmasi.
4. Trigger `trg_orders_occupy_table` otomatis mengubah status meja menjadi **Terisi** (`occupied`) secara *real-time*.
5. Pesanan masuk langsung ke **Kelola Pesanan** dan **Tiket Dapur** admin.
6. Setelah tamu selesai, kasir menekan **Done (Kosongkan Meja)** di halaman **Meja & QR Code** agar meja kembali **Tersedia**.

### B. Alur Takeaway & Kasir POS Offline
- **Takeaway (Mandiri)**: Pelanggan membuka website, memilih menu, memilih *Takeaway*, lalu melacak status hingga **Siap Diambil**.
- **Kasir POS Offline**: Untuk pelanggan tanpa HP, kasir membuka menu **Kasir POS (Offline)** (`/admin/pos`), memilih menu & meja (jika Dine-in), lalu melanjutkan langsung ke **Kasir & Transaksi** untuk pembayaran dan cetak struk.

### C. Alur Laci Kas & Tutup Kasir
1. Kasir membuka shift di **Laci Kas** dengan menginput modal awal laci.
2. Setiap pengambilan/penambahan uang tunai dicatat di **Kas Masuk / Kas Keluar**.
3. Saat tutup warung, kasir menghitung uang fisik laci dan menutup shift; sistem menghitung otomatis selisih (`+` / `-`) laci tunai serta merekap total omzet QRIS dan Transfer.
