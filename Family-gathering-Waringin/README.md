# Family Gathering Kp. Waringin Go to Bandung 🏔️🚌

Aplikasi Web Manajemen Family Gathering Kp. Waringin ke Bandung yang responsif untuk perangkat mobile (HP) dan desktop.
Dibuat dengan **HTML5 + Tailwind CSS + LocalStorage + JSON Database (100% Client-Side)** dan siap untuk **pengisian data secara manual**.

---

## 🔐 Sistem Login Admin & Hak Akses (Role-Based Permissions)

Sistem ini memisahkan akses antara **Admin (Panitia)** dan **Publik (Warga/Tamu)** agar data keuangan dan absensi aman dari perubahan yang tidak disengaja:

| Fitur | Publik (Warga) | Admin / Panitia | Keterangan |
| :--- | :---: | :---: | :--- |
| **Pilih / Booking Kursi Bus** | ✅ **Bebas CRUD** | ✅ **Full CRUD** | Warga bebas memilih & membooking kursi bus sendiri |
| **Lihat & Share Rundown WA** | ✅ **Bisa Lihat & Share** | ✅ **Full CRUD** | Publik dapat melihat & share rundown ke grup WA |
| **Absensi Kehadiran Lapangan** | 👁️ *Hanya Lihat* | ✅ **Full CRUD** | Hanya panitia yang dapat klik-klik centang hadir/belum |
| **Kelola Pembayaran & Peserta** | 👁️ *Hanya Lihat* | ✅ **Full CRUD** | Tambah peserta, edit nominal bayar, hapus peserta |
| **Ubah Tarif Biaya per Orang** | 👁️ *Hanya Lihat* | ✅ **Bisa Ubah** | Klik target biaya di header untuk mengubah tarif |
| **Backup & Restore Database** | 👁️ *Hanya Lihat* | ✅ **Ekspor / Impor** | Download berkas `.json` dan restore data kapan saja |

### 🔑 Kredensial Admin
- **Password Default**: `admin123`
- **Ubah Password**: Klik ikon kunci 🔑 pada badge panitia setelah login untuk mengganti password sesuai keinginan.

---

## 🚀 Fitur Lengkap Aplikasi

### 1. 💰 Manajemen Pembayaran & Peserta (CRUD Admin)
- **Status Data**: Bersih (*clean slate* / 0 peserta) siap diinput manual oleh panitia.
- **Tarif per Orang**: Default Rp 230.000 (dapat diubah fleksibel lewat tombol *Ubah Biaya*).
- **Nomor WhatsApp**: Field nomor telepon WhatsApp pada saat tambah atau update peserta.
- **📲 Pengingat Tagihan WhatsApp Otomatis (1-Click WA Reminder)**:
  - Tombol **"Tagih WA"** pada setiap kartu peserta yang belum lunas.
  - Sekali klik langsung membuka chat WhatsApp dengan pesan tagihan yang ramah, sopan, dan otomatis menghitung nominal bayar, sisa kekurangan uang, dan mengingatkan batas waktu keberangkatan.
  - Tombol **"Bukti WA"** untuk mengirim tanda terima lunas resmi ke peserta yang sudah menyelesaikan pembayaran.
  - Tombol **"Tagih Semua (WA)"** (ikon toa broadcast) untuk melihat rekapitulasi siapa saja yang belum lunas beserta tombol aksi cepat.
- **Fitur Sort Nama & Urutan Lengkap**:
  - 🔤 **Nama (A &rarr; Z)**
  - 🔤 **Nama (Z &rarr; A)**
  - 🔢 **ID / Urutan Daftar**
  - 💰 **Pembayaran Tertinggi**
  - ⏳ **Sisa Kurang Terbanyak**
  - 🚌 **Nomor Kursi Bus**
- **Statistik Otomatis**: Total Terkumpul, Sisa Kekurangan, dan Persentase Pelunasan.

---

### 2. 🚌 Booking Kursi Bus Pariwisata (Publik Bebas CRUD)
- **Denah Bus Visual 2-2**: Konfigurasi 36 Kursi Penumpang (Baris 1–9, A, B, C, D).
- Posisi Sopir, Pintu Masuk, dan Tour Leader.
- **Indikator Kursi**:
  - 🟢 Hijau: Kursi Kosong (Tersedia untuk dibooking).
  - 🔵 Biru: Terisi oleh peserta yang sudah Lunas.
  - 🟡 Kuning: Terisi oleh peserta Cicil / DP.
  - 🔴 Merah: Terisi oleh peserta belum bayar.
- **Booking Interaktif**: Siapapun (publik/warga) dapat mengklik kursi mana saja untuk memilih namanya atau mengosongkan kursi tanpa perlu login admin.
- **Auto-Assign Pintar**: Tombol otomatis untuk menempatkan peserta lunas ke kursi yang masih kosong.

---

### 3. 📅 Rundown Acara & Kirim Rundown ke WA
- **Input Manual & Edit**: Tambah agenda jadwal kegiatan sesuai kesepakatan panitia dengan tombol **"Tambah Agenda"** (khusus admin).
- **Template Cepat**: Tombol **"Template Bandung"** untuk memuat susunan acara rekomendasi (wisata Lembang, kuliner Sunda, games doorprize, rest area, dll).
- **Kirim Rundown ke WhatsApp (Bisa Publik & Admin)**:
  - Tombol **"Kirim Rundown ke WA"** untuk langsung menyalin atau membagikan susunan acara lengkap ke grup WhatsApp RT/Keluarga Kp. Waringin.
  - Dilengkapi informasi dresscode kaos gathering dan daftar perlengkapan wajib (jaket, obat pribadi, powerbank).

---

### 4. ✅ Absensi & Ceklis Lapangan (CRUD Admin Saja, Publik View-Only)
Fitur penting untuk panitia saat memantau kehadiran warga di setiap titik perjalanan dengan sistem **klik-klik sentuhan mudah**:
- **5 Titik Checkpoint Otomatis**:
  1. 🚍 **1. Keberangkatan (Titik Kumpul)**: Pengecekan saat naik bus di Kp. Waringin.
  2. ☕ **2. Rest Area Tol (Perjalanan Pergi)**: Pengecekan sarapan, toilet, & sholat di Tol Cipularang.
  3. 🏔️ **3. Tempat Wisata Bandung / Lembang**: Pengecekan saat tiba & berkumpul di lokasi wisata.
  4. 🛍️ **4. Rest Area / Belanja (Pulang)**: Pengecekan belanja oleh-oleh & istirahat perjalanan pulang.
  5. 🏠 **5. Tiba di Kp. Waringin**: Pengecekan akhir kepulangan seluruh warga dengan selamat.
- **Interaksi Satu Sentuhan**: Admin cukup klik kartu peserta untuk menandai `HADIR` (warna hijau) atau `BELUM`.
- **Waktu Check-in Otomatis**: Mencatat jam check-in otomatis (misal: *05:42 WIB*).
- **Tampilan Nomor Kursi Bus**: Memudahkan panitia mengecek nomor kursi warga yang belum naik ke bus.
- **Aksi Cepat Admin**: Tombol **"Semua Hadir"** dan **"Reset Titik Ini"**.
- **Lapor Absen ke WhatsApp**: Otomatis men-generate pesan WA yang merinci siapa saja yang sudah di bus dan siapa yang belum hadir/belum naik.

---

### 5. ⚡ Database Supabase Cloud & Sinkronisasi Realtime 🚀
Aplikasi mendukung **Supabase Cloud (PostgreSQL)** dengan fitur sinkronisasi langsung:
- **Fitur Realtime Broadcast**: Saat ada warga yang membooking kursi bus lewat HP mereka, layar HP panitia dan warga lain langsung ter-update secara otomatis detik itu juga tanpa perlu me-refresh halaman!
- **Dua Lapisan Penyimpanan (Dual Layer)**:
  1. ☁️ **Cloud Database (Supabase)**: Sinkronisasi online live antar semua perangkat.
  2. 💾 **Lokal Browser (LocalStorage)**: Cadangan otomatis agar aplikasi tetap dapat diakses meski offline atau koneksi internet lemah.

#### 🚀 Cara Menjalankan & Hosting di Vercel:
1. **Push ke GitHub**:
   Repository ini telah dilengkapi file `.gitignore`, `vercel.json`, dan `api/config.js` sehingga kredensial aman dari repository publik.
2. **Import ke Vercel**:
   - Hubungkan repository GitHub Anda ke Vercel.
   - Buka **Settings > Environment Variables** di Vercel Dashboard, lalu tambahkan:
     - `SUPABASE_URL`: URL project Supabase Anda (misal `https://xyz.supabase.co`)
     - `SUPABASE_ANON_KEY`: Anon public key dari Supabase Anda
3. **Deploy**:
   - Vercel Serverless Function (`api/config.js`) akan otomatis menyuplai konfigurasi Supabase ke browser secara aman.

#### 💻 Menjalankan Secara Lokal:
- Salin `config.example.js` menjadi `config.js` (file ini otomatis diabaikan oleh `.gitignore`).
- Masukkan `SUPABASE_URL` dan `SUPABASE_ANON_KEY` Anda di dalam `config.js`.
- Buka `index.html` langsung di browser!

#### 🛠️ Langkah Setup Database di Supabase (Hanya Dilakukan Sekali):
1. Buka [Supabase Dashboard](https://supabase.com/dashboard) &rarr; Masuk ke **SQL Editor**.
2. Buka file **`supabase_schema.sql`** yang ada di folder ini (atau klik tombol **"Salin Script SQL"** di dalam modal database aplikasi).
3. Tempel seluruh isi script SQL ke dalam kotak editor SQL Supabase, lalu klik **"RUN"**.
4. Kembali ke aplikasi dan klik **"Cek Ulang"**. Status akan langsung berubah menjadi **🟢 Cloud Live**!

---

### 6. 💾 Database JSON (Backup & Restore) & Rekap Keuangan
- **Penyimpanan Lokal (LocalStorage)**: Seluruh perubahan otomatis tersimpan di peramban browser perangkat Anda.
- **Ekspor Database JSON**: Unduh seluruh data peserta, pembayaran, kursi bus, rundown, dan absensi dalam satu file `.json`.
- **Impor Database JSON**: Pulihkan atau pindahkan data dari HP ke laptop panitia lain dengan mudah tanpa server.
- **Rekapitulasi Keuangan WhatsApp**: Format rekap kas gathering lengkap dengan daftar peserta lunas, cicil, dan belum bayar siap disalin ke grup WA.

---

## 💻 Cara Menggunakan

1. **Sebagai Warga / Tamu**:
   - Langsung buka tab **Kursi Bus** untuk memilih nomor kursi Anda (otomatis tersinkronisasi realtime ke cloud).
   - Buka tab **Rundown** untuk mengecek jadwal acara dan menyalin susunan acara ke WhatsApp.
   - Buka tab **Pembayaran** atau **Absensi** untuk memantau status.
2. **Sebagai Panitia (Admin)**:
   - Klik tombol **"Login"** di pojok kanan atas.
   - Masukkan **Email** dan **Password** akun Supabase Authentication Anda.
   - Setelah login, Anda memiliki akses penuh untuk menambah peserta, mengupdate pembayaran, menagih via WhatsApp dengan 1 klik, dan mencentang absensi di setiap checkpoint.
3. **Sinkronisasi Data Lokal ke Supabase**:
   - Jika memiliki data peserta yang sudah diinput secara lokal, buka tab **Rekap & DB** lalu klik tombol **"Upload Lokal ke Cloud"** untuk mengunggah seluruh data ke Supabase Cloud.
