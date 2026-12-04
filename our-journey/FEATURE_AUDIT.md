# Our Journey — Audit Fitur dan Status

## Fitur yang sudah tersedia pada paket ini

| Menu | Status implementasi | Catatan |
|---|---|---|
| Beranda / Overview | Aktif | Ringkasan pemasukan, pengeluaran, impian, kenangan, agenda, tugas; data diambil dari Supabase. |
| Keuangan | CRUD | Tambah, lihat, ubah, hapus transaksi pemasukan/pengeluaran. |
| Daftar Impian | CRUD | Deskripsi, kategori, estimasi biaya, prioritas, status. |
| Persiapan Pernikahan | CRUD | Tugas, kategori, tenggat, status, catatan. |
| Kalender Bersama | CRUD agenda | Menyimpan acara dan waktu; belum berupa tampilan kalender bulanan/pekanan. |
| Quest Bersama | CRUD | Tantangan, deskripsi, poin, status. |
| Couple Lab | Penyimpanan sesi | Pertanyaan disimpan sebagai JSON; UI kuis interaktif dan penyimpanan jawaban belum dibuat. |
| Cerita Kita | CRUD kenangan | Kenangan dengan visibilitas Bersama/Pribadi. |
| Arsip Kenangan | CRUD kenangan | Menggunakan data kenangan yang sama dengan Cerita Kita. |
| Time Capsule | CRUD surat | Judul, pesan, waktu buka, visibilitas. Pembatasan buka otomatis perlu dites pada kebijakan database sebelum produksi. |
| Simulasi Masa Depan | Kalkulator | Estimasi bulan untuk mencapai target tabungan dari angka yang dimasukkan. Tidak menyimpan simulasi. |
| Showcase Studio | Berbagi kenangan | Menampilkan kenangan Bersama dan menyiapkan pesan WhatsApp untuk item yang dipilih. |
| Tempat Kita | CRUD | Nama tempat, lokasi teks, catatan, status kunjungan. Belum ada peta interaktif. |
| Ide Rumah | CRUD | Ruangan, ide, tautan referensi, estimasi biaya, catatan. |
| Ringkasan Perjalanan | Statistik | Menghitung jumlah kenangan, impian, quest selesai, tugas selesai dari database. |
| Aktivitas | Riwayat | Membaca log aktivitas yang tersedia; kelengkapan log bergantung pada tindakan yang dicatat. |
| Data Diri | Aktif | Ubah nama/foto, peran, lihat kode ruang dan anggota. |
| Catatan Pribadi | CRUD | Catatan per akun, bergantung pada RLS yang benar. |
| Notifikasi | CRUD dasar | Membuat/melihat notifikasi; penjadwalan notifikasi otomatis dan status baca khusus belum dibuat. |
| Pengaturan | Dasar | Informasi akun dan pintasan ke Data Diri; preferensi tema/notifikasi belum disimpan. |
| Keamanan | Dasar | Keluar akun dan pengingat keamanan; reset kata sandi/MFA belum disediakan di UI. |
| Berbagi WhatsApp | Aktif sebagai tautan | Menggunakan WhatsApp Click to Chat (`wa.me`). Pengguna tetap menekan Kirim di WhatsApp; bukan WhatsApp Business API. |
| Salin tautan | Aktif saat hosting | Menyalin URL halaman masuk untuk dibagikan ke pasangan. URL lokal `file://` tidak dapat dibagikan sebagai situs publik. |
| Login & onboarding | Aktif | Supabase Auth; akun yang belum punya profil diarahkan ke Data Diri/onboarding. |
| Sinkronisasi realtime | Disiapkan | Memerlukan tabel dimasukkan ke publikasi Realtime Supabase dan RLS yang benar. Wajib diuji pada dua akun. |

## Penting sebelum dianggap siap produksi

1. Jalankan seluruh `database/schema.sql` pada proyek Supabase yang benar.
2. Pastikan fungsi `setup_our_journey_profile` tersedia dengan signature yang dipanggil aplikasi.
3. Periksa **Authentication → Users**, login, onboarding, buat ruang pasangan, lalu uji akun kedua bergabung memakai UUID ruang.
4. Uji isolasi data: dua akun dalam satu ruang dapat melihat data Bersama; catatan Pribadi hanya dapat dibaca pemiliknya.
5. Periksa kebijakan RLS untuk `time_capsules`, `private_notes`, `notifications`, dan `profiles` sebelum penggunaan nyata.
6. Uji Realtime dengan dua browser/akun. Jika tidak tersinkron, periksa publikasi `supabase_realtime` dan kebijakan RLS.
7. Deploy melalui HTTPS (misalnya hosting statis) agar tautan WhatsApp dapat dibuka dari perangkat lain. `file://` hanya untuk penggunaan lokal.
8. Untuk fitur gambar, unggah foto, pengingat terjadwal, kuis dengan jawaban, kalender visual, ekspor PDF, atau WhatsApp Business API, dibutuhkan implementasi lanjutan dan/atau konfigurasi layanan tambahan.

## Privasi berbagi

Tombol berbagi umum hanya menyiapkan tautan masuk aplikasi, bukan isi akun. Showcase hanya menampilkan kenangan dengan `visibility = shared` dan mengirim isi item hanya setelah pengguna menekan tombol berbagi untuk item tersebut. Jangan menaruh data sensitif pada kenangan Bersama.
