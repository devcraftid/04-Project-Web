# 🏨 Reservasi Hotel — Hotel Grand Pamulang

<div align="center">

![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![MariaDB](https://img.shields.io/badge/MariaDB-10.4-003545?style=for-the-badge&logo=mariadb&logoColor=white)
![Thymeleaf](https://img.shields.io/badge/Thymeleaf-005F0F?style=for-the-badge&logo=thymeleaf&logoColor=white)
![Maven](https://img.shields.io/badge/Maven-C71A36?style=for-the-badge&logo=apachemaven&logoColor=white)

**Aplikasi manajemen reservasi hotel berbasis web menggunakan Spring Boot & Thymeleaf**

*Tugas Akhir Semester (UAS) — Mata Kuliah Pemrograman II | 2025/2026*

</div>

---

## 📸 Screenshot Aplikasi

![Tampilan Daftar Reservasi](Screenshot.png)

---

## 📋 Deskripsi

**Reservasi Hotel** adalah aplikasi web full-stack untuk mengelola pemesanan kamar hotel secara efisien. Aplikasi ini dibangun menggunakan **Spring Boot MVC** dengan **Thymeleaf** sebagai template engine dan **MariaDB (XAMPP)** sebagai database.

Proyek ini mendemonstrasikan penerapan konsep-konsep utama **Pemrograman Berorientasi Objek (OOP)** seperti:
- ✅ **Encapsulation** — via getter/setter pada Entity `Reservasi`
- ✅ **Abstraction** — via layered architecture (Controller → Service → Repository)
- ✅ **Exception Handling** — via custom `ReservasiException`
- ✅ **Dependency Injection** — via Spring IoC Container

---

## 🚀 Fitur Utama

| Fitur | Deskripsi |
|---|---|
| 📋 **Daftar Reservasi** | Tampilan tabel lengkap semua data reservasi |
| ➕ **Tambah Reservasi** | Form untuk membuat reservasi baru dengan validasi |
| ✏️ **Edit Reservasi** | Ubah data reservasi yang sudah ada |
| 🔍 **Detail Reservasi** | Tampilan detail lengkap termasuk harga total |
| 🗑️ **Hapus Reservasi** | Hapus data reservasi dari sistem |
| ✅ **Check-Out** | Ubah status tamu menjadi CHECK-OUT |
| ❌ **Batalkan Reservasi** | Ubah status menjadi DIBATALKAN |
| 🔎 **Pencarian** | Cari tamu berdasarkan nama atau filter tipe kamar |
| 📊 **Dashboard Statistik** | Ringkasan total reservasi, aktif, dan tamu hari ini |
| 🚫 **Anti Double-Booking** | Validasi kamar tidak bisa dipesan dua kali di tanggal bersamaan |
| 💰 **Kalkulasi Harga Otomatis** | Harga dihitung otomatis dari tipe kamar × jumlah malam |

---

## 🏗️ Arsitektur & Struktur Proyek

```
ReservasiHotelUAS/
│
├── 📁 database/
│   └── reservasi_hotel.sql          # Script SQL (buat tabel + data contoh)
│
├── 📁 src/main/
│   ├── 📁 java/com/hotel/reservasi/
│   │   ├── ReservasiHotelApplication.java   # Main class (entry point)
│   │   ├── 📁 controller/
│   │   │   ├── HomeController.java          # Redirect root ke /reservasi
│   │   │   └── ReservasiController.java     # Semua HTTP endpoint reservasi
│   │   ├── 📁 model/
│   │   │   └── Reservasi.java               # Entity JPA / domain model
│   │   ├── 📁 repository/
│   │   │   └── ReservasiRepository.java     # Spring Data JPA repository
│   │   ├── 📁 service/
│   │   │   └── ReservasiService.java        # Business logic layer
│   │   └── 📁 exception/
│   │       └── ReservasiException.java      # Custom runtime exception
│   │
│   └── 📁 resources/
│       ├── application.properties           # Konfigurasi app & database
│       ├── 📁 templates/reservasi/
│       │   ├── index.html                   # Halaman daftar reservasi
│       │   ├── form.html                    # Form tambah/edit reservasi
│       │   └── detail.html                  # Halaman detail reservasi
│       └── 📁 static/                       # CSS, JS, gambar statis
│
├── pom.xml                                  # Konfigurasi Maven & dependencies
└── README.md
```

### Alur Arsitektur (MVC)

```
Browser → Controller → Service → Repository → Database (MariaDB)
               ↓
           Thymeleaf Template → Browser
```

---

## 🛠️ Tech Stack

| Komponen | Teknologi | Versi |
|---|---|---|
| **Backend** | Spring Boot | 3.2.5 |
| **Language** | Java | 21 |
| **Template Engine** | Thymeleaf | (via Spring Boot) |
| **ORM** | Spring Data JPA / Hibernate | (via Spring Boot) |
| **Database** | MariaDB | 10.4 (via XAMPP) |
| **JDBC Driver** | MariaDB Connector/J | (via Spring Boot) |
| **Validation** | Bean Validation (Jakarta EE) | (via Spring Boot) |
| **Build Tool** | Apache Maven | 3.x |
| **Server** | Embedded Apache Tomcat | (via Spring Boot) |

---

## 💾 Struktur Database

### Tabel: `reservasi`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | BIGINT AUTO_INCREMENT | Primary Key |
| `nama_tamu` | VARCHAR(100) | Nama lengkap tamu hotel |
| `nomor_kamar` | VARCHAR(10) | Nomor kamar yang dipesan |
| `tipe_kamar` | VARCHAR(50) | Standard / Deluxe / Suite / Presidential |
| `tanggal_checkin` | DATE | Tanggal check-in tamu |
| `tanggal_checkout` | DATE | Tanggal check-out tamu |
| `status` | VARCHAR(20) | AKTIF / CHECK-OUT / DIBATALKAN |
| `catatan` | VARCHAR(500) | Catatan atau permintaan khusus tamu |

### Harga Per Malam

| Tipe Kamar | Harga / Malam |
|---|---|
| 🛏️ Standard | Rp 350.000 |
| 🛏️✨ Deluxe | Rp 600.000 |
| 🛎️ Suite | Rp 1.200.000 |
| 👑 Presidential | Rp 2.500.000 |

---

## ⚙️ Cara Menjalankan Aplikasi

### Prasyarat

Sebelum menjalankan, pastikan sudah terinstal:

- ☕ **Java JDK 21** → [Download](https://adoptium.net/)
- 📦 **Apache Maven 3.x** → [Download](https://maven.apache.org/)
- 🗄️ **XAMPP** (dengan MySQL/MariaDB 10.4) → [Download](https://www.apachefriends.org/)
- 🖥️ **IDE**: NetBeans, IntelliJ IDEA, atau Eclipse

---

### Langkah 1 — Setup Database

1. Buka **XAMPP Control Panel** dan **Start** service **MySQL/MariaDB**
2. Buka **phpMyAdmin** di browser: `http://localhost/phpmyadmin`
3. Import file SQL:
   - Pilih menu **Import**
   - Upload file `database/reservasi_hotel.sql`
   - Klik **Go**

   **Atau** jalankan via MySQL CLI:
   ```sql
   mysql -u root -p < database/reservasi_hotel.sql
   ```

---

### Langkah 2 — Clone & Konfigurasi

```bash
# Clone repository
git clone https://github.com/devcraftid/Reservasi_Hotel.git
cd Reservasi_Hotel
```

Edit `src/main/resources/application.properties` sesuai konfigurasi lokal Anda:

```properties
spring.datasource.url=jdbc:mariadb://localhost:3306/reservasi_hotel
spring.datasource.username=root
spring.datasource.password=           # Kosongkan jika tidak ada password (default XAMPP)
```

---

### Langkah 3 — Build & Jalankan

#### Via Maven (Terminal)
```bash
# Build project
mvn clean install

# Jalankan aplikasi
mvn spring-boot:run
```

#### Via NetBeans
1. **File** → **Open Project** → pilih folder proyek
2. Klik kanan project → **Run**

#### Via IntelliJ IDEA
1. Buka project
2. Jalankan class `ReservasiHotelApplication.java`

---

### Langkah 4 — Akses Aplikasi

Setelah aplikasi berjalan, buka browser dan akses:

```
http://localhost:8080
```

Aplikasi akan otomatis redirect ke halaman daftar reservasi di `http://localhost:8080/reservasi`

---

## 🔗 Endpoint URL

| Method | URL | Deskripsi |
|---|---|---|
| `GET` | `/` | Redirect ke `/reservasi` |
| `GET` | `/reservasi` | Daftar semua reservasi |
| `GET` | `/reservasi?cari={nama}` | Cari tamu berdasarkan nama |
| `GET` | `/reservasi?tipeKamar={tipe}` | Filter berdasarkan tipe kamar |
| `GET` | `/reservasi/tambah` | Form tambah reservasi baru |
| `POST` | `/reservasi/tambah` | Proses simpan reservasi baru |
| `GET` | `/reservasi/{id}` | Detail reservasi |
| `GET` | `/reservasi/edit/{id}` | Form edit reservasi |
| `POST` | `/reservasi/edit/{id}` | Proses update reservasi |
| `POST` | `/reservasi/hapus/{id}` | Hapus reservasi |
| `POST` | `/reservasi/checkout/{id}` | Ubah status ke CHECK-OUT |
| `POST` | `/reservasi/batal/{id}` | Ubah status ke DIBATALKAN |

---

## 🧩 Konsep OOP yang Diterapkan

### 1. Encapsulation
```java
// Reservasi.java — semua field bersifat private, diakses via getter/setter
private String namaTamu;
public String getNamaTamu() { return namaTamu; }
public void setNamaTamu(String namaTamu) { this.namaTamu = namaTamu; }
```

### 2. Abstraction (Layered Architecture)
```
Controller  ──► hanya menangani HTTP request/response
Service     ──► hanya berisi business logic
Repository  ──► hanya berinteraksi dengan database
```

### 3. Exception Handling (Custom Exception)
```java
// Custom exception untuk error bisnis
throw ReservasiException.kamarPenuh(nomorKamar);
throw ReservasiException.tidakDitemukan(id);
throw ReservasiException.tanggalTidakValid();
```

### 4. Dependency Injection (Spring IoC)
```java
// Constructor injection — best practice Spring Boot
public ReservasiController(ReservasiService reservasiService) {
    this.reservasiService = reservasiService;
}
```

### 5. Business Methods pada Entity
```java
// Kalkulasi otomatis dari dalam model
public long getJumlahMalam() { ... }
public long getHargaTotal() { ... }
```

---

## 🔐 Validasi Form

Validasi input menggunakan **Bean Validation (Jakarta EE)**:

| Field | Aturan Validasi |
|---|---|
| Nama Tamu | Wajib diisi, minimal 2 karakter, maksimal 100 karakter |
| Nomor Kamar | Wajib diisi |
| Tipe Kamar | Wajib dipilih |
| Tanggal Check-In | Wajib diisi |
| Tanggal Check-Out | Wajib diisi, harus setelah tanggal check-in |
| Anti Double Booking | Kamar tidak bisa dipesan 2x di tanggal yang sama |

---

## 👨‍💻 Informasi Pengembang

| | |
|---|---|
| **Nama** | Fadhe (devcraftid) |
| **Mata Kuliah** | Pemrograman II |
| **Semester** | Genap 2025/2026 |
| **Institusi** | Universitas Pamulang |
| **GitHub** | [@devcraftid](https://github.com/devcraftid) |

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan **tugas akademik (UAS)**. Bebas digunakan sebagai referensi pembelajaran.

---

<div align="center">
  Dibuat dengan ❤️ menggunakan Spring Boot | UAS Pemrograman II 2025/2026
</div>
