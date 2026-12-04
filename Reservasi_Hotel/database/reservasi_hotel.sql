-- =============================================================
-- Script Database: Aplikasi Reservasi Hotel
-- Database: reservasi_hotel (MySQL via XAMPP)
-- UAS Pemrograman II 2025/2026
-- =============================================================

-- 1. Buat database (jika belum ada)
CREATE DATABASE IF NOT EXISTS reservasi_hotel
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

-- 2. Gunakan database
USE reservasi_hotel;

-- 3. Hapus tabel lama (jika ada) - untuk keperluan ulang pengerjaan
DROP TABLE IF EXISTS reservasi;

-- 4. Buat tabel reservasi
CREATE TABLE reservasi (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'Primary Key',
    nama_tamu        VARCHAR(100) NOT NULL             COMMENT 'Nama lengkap tamu hotel',
    nomor_kamar      VARCHAR(10)  NOT NULL             COMMENT 'Nomor kamar yang dipesan',
    tipe_kamar       VARCHAR(50)  NOT NULL             COMMENT 'Standard/Deluxe/Suite/Presidential',
    tanggal_checkin  DATE         NOT NULL             COMMENT 'Tanggal check-in tamu',
    tanggal_checkout DATE         NOT NULL             COMMENT 'Tanggal check-out tamu',
    status           VARCHAR(20)  DEFAULT 'AKTIF'      COMMENT 'Status: AKTIF/CHECK-OUT/DIBATALKAN',
    catatan          VARCHAR(500) DEFAULT NULL         COMMENT 'Catatan atau permintaan khusus',
    CONSTRAINT chk_tanggal CHECK (tanggal_checkout > tanggal_checkin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Tabel data reservasi hotel';

-- 5. Insert data contoh
INSERT INTO reservasi (nama_tamu, nomor_kamar, tipe_kamar, tanggal_checkin, tanggal_checkout, status, catatan) VALUES
('Ahmad Fauzi',       '101', 'Standard',     '2026-07-01', '2026-07-03', 'AKTIF',     'Mohon siapkan extra pillow'),
('Siti Rahayu',       '201', 'Deluxe',       '2026-07-02', '2026-07-05', 'AKTIF',     'Perlu early check-in jam 10'),
('Budi Santoso',      '301', 'Suite',        '2026-07-01', '2026-07-04', 'CHECK-OUT', NULL),
('Dewi Anggraini',    '401', 'Presidential', '2026-07-03', '2026-07-07', 'AKTIF',     'VIP tamu korporat'),
('Reza Pratama',      '102', 'Standard',     '2026-06-28', '2026-06-30', 'CHECK-OUT', NULL),
('Nur Hidayah',       '202', 'Deluxe',       '2026-07-05', '2026-07-08', 'AKTIF',     'Permintaan kamar non-smoking'),
('Hendra Wijaya',     '103', 'Standard',     '2026-07-10', '2026-07-12', 'AKTIF',     NULL),
('Fitri Kusuma',      '302', 'Suite',        '2026-06-25', '2026-06-27', 'DIBATALKAN','Pembatalan mendadak');

-- 6. Verifikasi data
SELECT * FROM reservasi;

-- 7. Tampilkan ringkasan
SELECT
    COUNT(*) AS total_reservasi,
    SUM(CASE WHEN status = 'AKTIF' THEN 1 ELSE 0 END) AS total_aktif,
    SUM(CASE WHEN status = 'CHECK-OUT' THEN 1 ELSE 0 END) AS total_checkout,
    SUM(CASE WHEN status = 'DIBATALKAN' THEN 1 ELSE 0 END) AS total_dibatalkan
FROM reservasi;
