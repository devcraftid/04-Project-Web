package com.hotel.reservasi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * =============================================================
 * Kelas utama untuk menjalankan aplikasi Spring Boot
 * Aplikasi Reservasi Hotel - UAS Pemrograman II 2025/2026
 * =============================================================
 */
@SpringBootApplication
public class ReservasiHotelApplication {

    public static void main(String[] args) {
        SpringApplication.run(ReservasiHotelApplication.class, args);
        System.out.println("==============================================");
        System.out.println("  Aplikasi Reservasi Hotel berhasil berjalan!");
        System.out.println("  Buka browser: http://localhost:8080");
        System.out.println("==============================================");
    }
}
