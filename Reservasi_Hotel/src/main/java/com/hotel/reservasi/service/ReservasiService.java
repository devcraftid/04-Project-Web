package com.hotel.reservasi.service;

import com.hotel.reservasi.exception.ReservasiException;
import com.hotel.reservasi.model.Reservasi;
import com.hotel.reservasi.repository.ReservasiRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * =============================================================
 * Service Layer - Berisi logika bisnis Reservasi Hotel
 * Memisahkan business logic dari Controller (SRP/OOP principle)
 * =============================================================
 */
@Service
@Transactional
public class ReservasiService {

    private final ReservasiRepository reservasiRepository;

    // Constructor Injection (DI)
    public ReservasiService(ReservasiRepository reservasiRepository) {
        this.reservasiRepository = reservasiRepository;
    }

    // =============================================================
    // CREATE - Menyimpan reservasi baru
    // =============================================================
    public Reservasi simpanReservasi(Reservasi reservasi) {
        // Validasi tanggal
        validasiTanggal(reservasi);

        // Cek kamar bentrok
        validasiKetersediaanKamar(reservasi.getNomorKamar(),
                                   reservasi.getTanggalCheckIn(),
                                   reservasi.getTanggalCheckOut(),
                                   reservasi.getId() != null ? reservasi.getId() : -1L);

        return reservasiRepository.save(reservasi);
    }

    // =============================================================
    // READ - Mengambil semua data reservasi
    // =============================================================
    @Transactional(readOnly = true)
    public List<Reservasi> ambilSemuaReservasi() {
        return reservasiRepository.findAllByOrderByTanggalCheckInDesc();
    }

    // =============================================================
    // READ - Mengambil reservasi berdasarkan ID
    // =============================================================
    @Transactional(readOnly = true)
    public Reservasi ambilReservasiById(Long id) {
        return reservasiRepository.findById(id)
            .orElseThrow(() -> ReservasiException.tidakDitemukan(id));
    }

    // =============================================================
    // UPDATE - Memperbarui reservasi yang ada
    // =============================================================
    public Reservasi updateReservasi(Long id, Reservasi dataUpdate) {
        // Pastikan data lama ada
        Reservasi reservasiLama = ambilReservasiById(id);

        // Update field
        reservasiLama.setNamaTamu(dataUpdate.getNamaTamu());
        reservasiLama.setTipeKamar(dataUpdate.getTipeKamar());
        reservasiLama.setNomorKamar(dataUpdate.getNomorKamar());
        reservasiLama.setTanggalCheckIn(dataUpdate.getTanggalCheckIn());
        reservasiLama.setTanggalCheckOut(dataUpdate.getTanggalCheckOut());
        reservasiLama.setCatatan(dataUpdate.getCatatan());

        // Validasi tanggal setelah update
        validasiTanggal(reservasiLama);

        // Cek kamar bentrok (kecuali dirinya sendiri)
        validasiKetersediaanKamar(reservasiLama.getNomorKamar(),
                                   reservasiLama.getTanggalCheckIn(),
                                   reservasiLama.getTanggalCheckOut(),
                                   id);

        return reservasiRepository.save(reservasiLama);
    }

    // =============================================================
    // DELETE - Menghapus reservasi berdasarkan ID
    // =============================================================
    public void hapusReservasi(Long id) {
        // Pastikan data ada sebelum dihapus
        Reservasi reservasi = ambilReservasiById(id);
        reservasiRepository.delete(reservasi);
    }

    // =============================================================
    // UPDATE STATUS - Check-out atau Batalkan reservasi
    // =============================================================
    public Reservasi ubahStatus(Long id, String statusBaru) {
        Reservasi reservasi = ambilReservasiById(id);
        reservasi.setStatus(statusBaru);
        return reservasiRepository.save(reservasi);
    }

    // =============================================================
    // SEARCH - Cari reservasi berdasarkan nama tamu
    // =============================================================
    @Transactional(readOnly = true)
    public List<Reservasi> cariByNamaTamu(String nama) {
        return reservasiRepository.findByNamaTamuContainingIgnoreCase(nama);
    }

    // =============================================================
    // SEARCH - Cari reservasi berdasarkan tipe kamar
    // =============================================================
    @Transactional(readOnly = true)
    public List<Reservasi> cariByTipeKamar(String tipeKamar) {
        return reservasiRepository.findByTipeKamar(tipeKamar);
    }

    // =============================================================
    // DASHBOARD - Statistik
    // =============================================================
    @Transactional(readOnly = true)
    public long countAktif() {
        return reservasiRepository.findByStatus("AKTIF").size();
    }

    @Transactional(readOnly = true)
    public long countTotal() {
        return reservasiRepository.count();
    }

    @Transactional(readOnly = true)
    public long countHariIni() {
        return reservasiRepository.countReservasiAktifHariIni(LocalDate.now());
    }

    // =============================================================
    // PRIVATE METHODS - Validasi internal
    // =============================================================

    /**
     * Validasi: tanggal check-out harus setelah check-in
     */
    private void validasiTanggal(Reservasi reservasi) {
        if (reservasi.getTanggalCheckIn() == null || reservasi.getTanggalCheckOut() == null) {
            throw ReservasiException.tanggalTidakValid();
        }
        if (!reservasi.getTanggalCheckOut().isAfter(reservasi.getTanggalCheckIn())) {
            throw ReservasiException.tanggalTidakValid();
        }
    }

    /**
     * Validasi: kamar tidak boleh double-booking
     */
    private void validasiKetersediaanKamar(String nomorKamar, LocalDate checkIn,
                                            LocalDate checkOut, Long excludeId) {
        List<Reservasi> konflik = reservasiRepository.findKamarBentrok(
            nomorKamar, checkIn, checkOut, excludeId
        );
        if (!konflik.isEmpty()) {
            throw ReservasiException.kamarPenuh(nomorKamar);
        }
    }
}
