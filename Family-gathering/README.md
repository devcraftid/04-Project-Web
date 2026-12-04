# Family Gathering Kampoeng Waringin — Kawah Putih

Portal web resmi dan dashboard panitia untuk acara **Family Gathering Kampoeng Waringin** menuju **Kawah Putih, Bandung** — dilengkapi denah & reservasi kursi bus pariwisata 59 seat secara *real-time*, verifikasi status pembayaran, absensi QR/mandiri berbasis sesi, susunan rundown acara, galeri dokumentasi, serta ekspor laporan panitia.

Dibangun menggunakan **HTML5**, **Vanilla CSS modular**, **Vanilla JavaScript (ES6+)**, dan **Supabase** (tanpa perlu proses *build* / bundler).

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi](#teknologi)
- [Struktur Folder](#struktur-folder)
- [Skema Database Supabase](#skema-database-supabase)
- [Konfigurasi & Menjalankan Lokal](#konfigurasi--menjalankan-lokal)
- [Deployment (Vercel)](#deployment-vercel)

---

## Fitur Utama

### 1. Portal Publik (`index.html`)
- **Beranda (`home`):** Hero destinasi Kawah Putih, metadata acara dinamis, widget reservasi cepat, kartu *Popular Highlights*, peta rute Google Maps tersemat, kartu fitur layanan, dan akses kontak panitia via WhatsApp.
- **Pilih Kursi Bus (`booking`):** Reservasi kursi bus 59 seat secara atomik (mencegah tabrakan kursi). Pilihan kursi terbuka otomatis setelah nama peserta terverifikasi berstatus **LUNAS**.
- **Denah & Cari Peserta (`find`):** Pencarian peserta berdasarkan nama, nomor kursi, atau nomor HP, denah interaktif 59 kursi (konfigurasi 2–3 + barisan belakang 54–59), serta tombol salin/bagikan info kursi dan rekap seluruh kursi ke WhatsApp.
- **Absensi QR & Mandiri (`attendance`):** Form absensi peserta yang aktif mengikuti sesi yang dibuka panitia (`Berangkat`, `Checkpoint`, `Pulang`), validasi kecocokan nama dan nomor kursi, filter riwayat per sesi, serta salin rekap kehadiran ke WhatsApp.
- **Rundown Acara (`rundown`):** Daftar jadwal kegiatan terurut beserta fitur **Salin untuk WhatsApp**.
- **Bayar & Tukar Kursi (`payment-extra`):** Form konfirmasi bukti transfer ke WhatsApp bendahara dan pengajuan pertukaran nomor kursi ke panitia.
- **Panduan (`info`) & Galeri (`community`):** Checklist perlengkapan peserta, galeri foto dengan modal *lightbox*, buku tamu, dan kontak darurat panitia.
- **Navigasi Mobile Bottom Bar:** 4 menu utama di bagian bawah layar ponsel (*Beranda*, *Kursi Bus*, *Absensi*, *Lainnya*) beserta *drawer sheet* seluruh menu acara (`js/bottom-nav.js`).

### 2. Dashboard Admin Panitia (`admin.html` / `/admin`)
- **Autentikasi Admin:** Login menggunakan akun Supabase Auth (`auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'`).
- **Dashboard Ringkasan (`dashboard`):** Statistik total peserta, hadir vs belum hadir, kapasitas terisi 59 kursi (grafik batang & donut), aktivitas absensi terbaru, pratinjau denah bus, dan pintasan cepat.
- **Manajemen Peserta (`participants`) & Pembayaran (`payments`):** Tambah/edit peserta ke kursi bus, kelola status `lunas` / `belum_lunas`, pencarian cepat, dan penghapusan data tersinkron.
- **Absensi QR & Sesi (`attendance`):** Buka/tutup sesi absensi aktif, filter riwayat kehadiran per sesi/nama, dan hapus entri jika perlu.
- **Denah Kursi (`seats`):** Pengelolaan interaktif 59 kursi termasuk detail penumpang dan pengosongan kursi.
- **Rundown (`rundown`), Highlights (`highlights`), & Pengaturan (`settings`):** CRUD susunan jadwal, upload/ubah 4 kartu *Popular Highlights* beranda, serta pengaturan informasi acara.
- **Laporan & Backup (`reports`):** Ekspor data kursi dan absensi ke **CSV** (kompatibel Excel/Google Sheets), cetak laporan (`window.print`), dan unduh **Backup JSON** penuh.

---

## Teknologi

| Kategori | Stack / Layanan |
| :--- | :--- |
| **Frontend** | HTML5, Vanilla CSS (Modular), Vanilla JavaScript (ES6+) |
| **Tipografi & Ikon** | Google Fonts (`Inter`), Inline & Modular Vector SVG (`js/icons.js`) |
| **Backend & Database** | Supabase JS Client v2 (CDN `@supabase/supabase-js@2`) — Postgres, Auth, RLS |
| **Hosting** | Vercel (`cleanUrls` & rewrites di `vercel.json`) |

---

## Struktur Folder

```text
Family-gathering/
├── index.html                   # Halaman utama portal publik (8 sub-halaman terintegrasi)
├── admin.html                   # Portal login & dashboard manajemen panitia
├── css/
│   ├── base.css                 # Design tokens, reset, tipografi, tombol, kartu, tabel, toast
│   ├── public.css               # Styling halaman publik, hero, widget, denah 59 seat, footer
│   ├── admin.css                # Styling topbar, sidebar, metrik, grafik, tabel admin
│   ├── bottom-nav.css           # Bottom navigation bar mobile & drawer sheet "Lainnya"
│   └── icons.css                # Styling badge ikon & animasi micro-interaction
├── js/
│   ├── config.js                # Konfigurasi Supabase, susunan kursi 59 seat, & utilitas global
│   ├── icons.js                 # Library SVG ikon modern untuk navigasi & menu drawer
│   ├── public.js                # Controller portal publik (booking, absensi, cari, rundown, WA)
│   ├── admin.js                 # Controller dashboard admin (auth, CRUD, sesi, CSV/JSON backup)
│   └── bottom-nav.js            # Controller bottom navigation bar & modal drawer mobile
├── img/
│   ├── banner-kawah-putih.jpg   # Foto banner hero & galeri Kawah Putih
│   ├── feature-attendance.jpg   # Foto kartu fitur absensi
│   ├── feature-booking.jpg      # Foto kartu fitur booking kursi
│   ├── feature-info.jpg         # Foto kartu fitur panduan & rundown
│   ├── highlight-bus.jpg        # Foto highlight & galeri armada bus
│   ├── highlight-date.jpg       # Foto highlight tanggal/titik kumpul
│   ├── highlight-dest.jpg       # Foto highlight destinasi wisata
│   └── highlight-gather.jpg     # Foto highlight kebersamaan warga
├── supabase/
│   └── schema.sql               # Skema lengkap tabel, seed 59 kursi, & kebijakan RLS Supabase
└── vercel.json                  # Konfigurasi cleanUrls dan rewrite rute Vercel
```

---

## Skema Database Supabase

Seluruh definisi tabel dan kebijakan keamanan berada di [`supabase/schema.sql`](./supabase/schema.sql):

| Tabel | Fungsi |
| :--- | :--- |
| `kursi_bus` | Menyimpan 59 slot kursi (`nomor_kursi` 1–59), nama peserta, dan nomor HP |
| `attendance_sessions` | Menyimpan sesi absensi aktif/nonaktif yang dibuka panitia |
| `absensi` | Catatan kehadiran peserta per sesi beserta waktu dan sumber absen |
| `event_settings` | Pengaturan global acara dan konten 4 kartu *Popular Highlights* (`id = 1`) |
| `rundown_items` | Daftar jadwal kegiatan rundown beserta urutan tampil |
| `participant_payments` | Daftar status pembayaran peserta (`lunas` / `belum_lunas`) |
| `participant_paid_roster` | Roster verifikasi status pembayaran peserta untuk membuka akses booking |

**Catatan Admin Auth:** Kebijakan RLS admin memeriksa klaim JWT `(auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'`. Pastikan akun admin di **Supabase Authentication → Users** memiliki `app_metadata: { "role": "admin" }`.

---

## Konfigurasi & Menjalankan Lokal

1. **Setup Database Supabase:**
   - Buka **SQL Editor** pada proyek Supabase Anda.
   - Jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).

2. **Sesuaikan Kredensial Supabase:**
   - Buka [`js/config.js`](./js/config.js) dan sesuaikan `SUPABASE_URL` serta `SUPABASE_KEY` (publishable/anon key) dengan proyek Supabase Anda.

3. **Jalankan Server Lokal:**
   Karena aplikasi menggunakan HTML/CSS/JS statis tanpa bundler, cukup jalankan melalui web server statis lokal dari dalam folder `Family-gathering`:
   ```bash
   cd Family-gathering
   npx serve .
   ```
   Atau dengan Python:
   ```bash
   python -m http.server 8080
   ```
   Lalu buka:
   - Portal Publik: `http://localhost:8080/index.html`
   - Panel Admin: `http://localhost:8080/admin.html`

---

## Deployment (Vercel)

Proyek ini sudah dilengkapi dengan [`vercel.json`](./vercel.json) yang mengaktifkan `cleanUrls` dan mengarahkan `/admin` ke `/admin.html`:

1. Hubungkan repositori ke **Vercel** dan atur **Root Directory** ke `Family-gathering` (jika repositori berisi folder induk).
2. Tidak diperlukan perintah build khusus (proyek statis).
3. Setelah deploy, halaman publik tersedia di `/` dan dashboard admin di `/admin`.
