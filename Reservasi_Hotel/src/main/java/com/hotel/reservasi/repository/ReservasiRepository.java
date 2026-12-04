package com.hotel.reservasi.repository;

import com.hotel.reservasi.model.Reservasi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * =============================================================
 * Repository untuk akses data Reservasi ke database MySQL
 * Menggunakan Spring Data JPA (abstraksi JDBC)
 * =============================================================
 */
@Repository
public interface ReservasiRepository extends JpaRepository<Reservasi, Long> {

    /**
     * Mencari reservasi berdasarkan nama tamu (case-insensitive)
     */
    List<Reservasi> findByNamaTamuContainingIgnoreCase(String namaTamu);

    /**
     * Mencari reservasi berdasarkan tipe kamar
     */
    List<Reservasi> findByTipeKamar(String tipeKamar);

    /**
     * Mencari reservasi berdasarkan status
     */
    List<Reservasi> findByStatus(String status);

    /**
     * Mencari reservasi berdasarkan nomor kamar
     */
    List<Reservasi> findByNomorKamar(String nomorKamar);

    /**
     * Mengecek apakah kamar sudah dipesan pada rentang tanggal tertentu
     * Digunakan untuk validasi konflik booking (Exception Handling)
     */
    @Query("SELECT r FROM Reservasi r WHERE r.nomorKamar = :nomorKamar " +
           "AND r.status = 'AKTIF' " +
           "AND r.id != :excludeId " +
           "AND ((r.tanggalCheckIn < :checkOut) AND (r.tanggalCheckOut > :checkIn))")
    List<Reservasi> findKamarBentrok(
        @Param("nomorKamar") String nomorKamar,
        @Param("checkIn") LocalDate checkIn,
        @Param("checkOut") LocalDate checkOut,
        @Param("excludeId") Long excludeId
    );

    /**
     * Menghitung total reservasi aktif hari ini
     */
    @Query("SELECT COUNT(r) FROM Reservasi r WHERE r.status = 'AKTIF' " +
           "AND r.tanggalCheckIn <= :today AND r.tanggalCheckOut > :today")
    long countReservasiAktifHariIni(@Param("today") LocalDate today);

    /**
     * Mengambil semua reservasi diurutkan berdasarkan tanggal check-in terbaru
     */
    List<Reservasi> findAllByOrderByTanggalCheckInDesc();
}
