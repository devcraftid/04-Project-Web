package com.hotel.reservasi.exception;

/**
 * =============================================================
 * Custom Exception untuk Aplikasi Reservasi Hotel
 * Menangani error bisnis seperti:
 * - Kamar penuh / sudah dipesan
 * - Tanggal check-out sebelum check-in
 * - Reservasi tidak ditemukan
 * =============================================================
 */
public class ReservasiException extends RuntimeException {

    // Kode error untuk identifikasi jenis kesalahan
    private final String kodeError;

    // ---- Constructor dasar ----
    public ReservasiException(String pesan) {
        super(pesan);
        this.kodeError = "RESERVASI_ERROR";
    }

    // ---- Constructor dengan kode error ----
    public ReservasiException(String kodeError, String pesan) {
        super(pesan);
        this.kodeError = kodeError;
    }

    // ---- Constructor dengan cause ----
    public ReservasiException(String pesan, Throwable cause) {
        super(pesan, cause);
        this.kodeError = "RESERVASI_ERROR";
    }

    public String getKodeError() {
        return kodeError;
    }

    // =============================================================
    // Static Factory Methods (untuk kemudahan penggunaan)
    // =============================================================

    /**
     * Exception saat kamar penuh / sudah dipesan
     */
    public static ReservasiException kamarPenuh(String nomorKamar) {
        return new ReservasiException(
            "KAMAR_PENUH",
            "Kamar nomor " + nomorKamar + " sudah dipesan pada tanggal tersebut. Silakan pilih kamar lain."
        );
    }

    /**
     * Exception saat reservasi tidak ditemukan
     */
    public static ReservasiException tidakDitemukan(Long id) {
        return new ReservasiException(
            "DATA_TIDAK_DITEMUKAN",
            "Reservasi dengan ID " + id + " tidak ditemukan dalam sistem."
        );
    }

    /**
     * Exception saat tanggal tidak valid
     */
    public static ReservasiException tanggalTidakValid() {
        return new ReservasiException(
            "TANGGAL_TIDAK_VALID",
            "Tanggal check-out harus lebih setelah tanggal check-in."
        );
    }
}
