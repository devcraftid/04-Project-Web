package com.hotel.reservasi.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

/**
 * =============================================================
 * Model / Entity Reservasi Hotel
 * Menggunakan konsep OOP dengan atribut:
 * - id, namaTamu, tipeKamar, tanggalCheckIn, tanggalCheckOut
 * Terhubung ke tabel 'reservasi' di database MySQL (XAMPP)
 * =============================================================
 */
@Entity
@Table(name = "reservasi")
public class Reservasi {

    // ---- Primary Key ----
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ---- Nama Tamu (wajib diisi, maks 100 karakter) ----
    @NotBlank(message = "Nama tamu tidak boleh kosong")
    @Size(min = 2, max = 100, message = "Nama tamu harus antara 2 sampai 100 karakter")
    @Column(name = "nama_tamu", nullable = false, length = 100)
    private String namaTamu;

    // ---- Tipe Kamar (Standard, Deluxe, Suite, Presidential) ----
    @NotBlank(message = "Tipe kamar tidak boleh kosong")
    @Column(name = "tipe_kamar", nullable = false, length = 50)
    private String tipeKamar;

    // ---- Tanggal Check-In ----
    @NotNull(message = "Tanggal check-in tidak boleh kosong")
    @Column(name = "tanggal_checkin", nullable = false)
    private LocalDate tanggalCheckIn;

    // ---- Tanggal Check-Out ----
    @NotNull(message = "Tanggal check-out tidak boleh kosong")
    @Column(name = "tanggal_checkout", nullable = false)
    private LocalDate tanggalCheckOut;

    // ---- Status Reservasi ----
    @Column(name = "status", length = 20)
    private String status = "AKTIF";

    // ---- Nomor Kamar ----
    @NotBlank(message = "Nomor kamar tidak boleh kosong")
    @Column(name = "nomor_kamar", nullable = false, length = 10)
    private String nomorKamar;

    // ---- Catatan Tambahan ----
    @Column(name = "catatan", length = 500)
    private String catatan;

    // =============================================================
    // Constructor
    // =============================================================
    public Reservasi() {}

    public Reservasi(String namaTamu, String tipeKamar, LocalDate tanggalCheckIn,
                     LocalDate tanggalCheckOut, String nomorKamar, String catatan) {
        this.namaTamu = namaTamu;
        this.tipeKamar = tipeKamar;
        this.tanggalCheckIn = tanggalCheckIn;
        this.tanggalCheckOut = tanggalCheckOut;
        this.nomorKamar = nomorKamar;
        this.catatan = catatan;
        this.status = "AKTIF";
    }

    // =============================================================
    // Method Bisnis
    // =============================================================

    /**
     * Menghitung jumlah malam menginap
     */
    public long getJumlahMalam() {
        if (tanggalCheckIn != null && tanggalCheckOut != null) {
            return java.time.temporal.ChronoUnit.DAYS.between(tanggalCheckIn, tanggalCheckOut);
        }
        return 0;
    }

    /**
     * Menghitung harga total berdasarkan tipe kamar dan jumlah malam
     */
    public long getHargaTotal() {
        long hargaPerMalam = switch (tipeKamar != null ? tipeKamar : "") {
            case "Standard"      -> 350_000L;
            case "Deluxe"        -> 600_000L;
            case "Suite"         -> 1_200_000L;
            case "Presidential"  -> 2_500_000L;
            default              -> 0L;
        };
        return hargaPerMalam * getJumlahMalam();
    }

    // =============================================================
    // Getter & Setter (OOP Encapsulation)
    // =============================================================
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNamaTamu() { return namaTamu; }
    public void setNamaTamu(String namaTamu) { this.namaTamu = namaTamu; }

    public String getTipeKamar() { return tipeKamar; }
    public void setTipeKamar(String tipeKamar) { this.tipeKamar = tipeKamar; }

    public LocalDate getTanggalCheckIn() { return tanggalCheckIn; }
    public void setTanggalCheckIn(LocalDate tanggalCheckIn) { this.tanggalCheckIn = tanggalCheckIn; }

    public LocalDate getTanggalCheckOut() { return tanggalCheckOut; }
    public void setTanggalCheckOut(LocalDate tanggalCheckOut) { this.tanggalCheckOut = tanggalCheckOut; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNomorKamar() { return nomorKamar; }
    public void setNomorKamar(String nomorKamar) { this.nomorKamar = nomorKamar; }

    public String getCatatan() { return catatan; }
    public void setCatatan(String catatan) { this.catatan = catatan; }

    @Override
    public String toString() {
        return "Reservasi{id=" + id + ", namaTamu='" + namaTamu + "', tipeKamar='" + tipeKamar + "'}";
    }
}
