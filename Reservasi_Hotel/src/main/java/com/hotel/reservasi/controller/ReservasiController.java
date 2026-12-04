package com.hotel.reservasi.controller;

import com.hotel.reservasi.exception.ReservasiException;
import com.hotel.reservasi.model.Reservasi;
import com.hotel.reservasi.service.ReservasiService;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.List;

/**
 * =============================================================
 * Controller - Menangani semua HTTP request untuk Reservasi
 * Menggunakan @Controller (MVC pattern dengan Thymeleaf)
 * =============================================================
 */
@Controller
@RequestMapping("/reservasi")
public class ReservasiController {

    private final ReservasiService reservasiService;

    // Constructor Injection
    public ReservasiController(ReservasiService reservasiService) {
        this.reservasiService = reservasiService;
    }

    // =============================================================
    // GET /reservasi - Daftar semua reservasi (dengan pencarian)
    // =============================================================
    @GetMapping
    public String daftarReservasi(
            @RequestParam(required = false) String cari,
            @RequestParam(required = false) String tipeKamar,
            Model model) {

        List<Reservasi> daftarReservasi;

        // Logika pencarian
        if (cari != null && !cari.isBlank()) {
            daftarReservasi = reservasiService.cariByNamaTamu(cari);
            model.addAttribute("cari", cari);
        } else if (tipeKamar != null && !tipeKamar.isBlank()) {
            daftarReservasi = reservasiService.cariByTipeKamar(tipeKamar);
            model.addAttribute("tipeKamarFilter", tipeKamar);
        } else {
            daftarReservasi = reservasiService.ambilSemuaReservasi();
        }

        // Data statistik untuk dashboard
        model.addAttribute("daftarReservasi", daftarReservasi);
        model.addAttribute("totalReservasi", reservasiService.countTotal());
        model.addAttribute("totalAktif", reservasiService.countAktif());
        model.addAttribute("totalHariIni", reservasiService.countHariIni());
        model.addAttribute("pageTitle", "Daftar Reservasi");

        return "reservasi/index";
    }

    // =============================================================
    // GET /reservasi/tambah - Form tambah reservasi baru
    // =============================================================
    @GetMapping("/tambah")
    public String formTambah(Model model) {
        model.addAttribute("reservasi", new Reservasi());
        model.addAttribute("pageTitle", "Tambah Reservasi");
        model.addAttribute("aksi", "tambah");
        return "reservasi/form";
    }

    // =============================================================
    // POST /reservasi/tambah - Proses simpan reservasi baru
    // =============================================================
    @PostMapping("/tambah")
    public String prosesTambah(
            @Valid @ModelAttribute("reservasi") Reservasi reservasi,
            BindingResult bindingResult,
            Model model,
            RedirectAttributes redirectAttributes) {

        // Cek error validasi form
        if (bindingResult.hasErrors()) {
            model.addAttribute("pageTitle", "Tambah Reservasi");
            model.addAttribute("aksi", "tambah");
            return "reservasi/form";
        }

        try {
            // Exception Handling: tangani error bisnis
            reservasiService.simpanReservasi(reservasi);
            redirectAttributes.addFlashAttribute("pesanSukses",
                "Reservasi untuk " + reservasi.getNamaTamu() + " berhasil disimpan!");
            return "redirect:/reservasi";

        } catch (ReservasiException e) {
            // Tampilkan pesan error ke form
            model.addAttribute("pesanError", e.getMessage());
            model.addAttribute("pageTitle", "Tambah Reservasi");
            model.addAttribute("aksi", "tambah");
            return "reservasi/form";

        } catch (Exception e) {
            model.addAttribute("pesanError", "Terjadi kesalahan sistem: " + e.getMessage());
            model.addAttribute("pageTitle", "Tambah Reservasi");
            model.addAttribute("aksi", "tambah");
            return "reservasi/form";
        }
    }

    // =============================================================
    // GET /reservasi/{id} - Detail reservasi
    // =============================================================
    @GetMapping("/{id}")
    public String detailReservasi(@PathVariable Long id, Model model,
                                   RedirectAttributes redirectAttributes) {
        try {
            Reservasi reservasi = reservasiService.ambilReservasiById(id);
            model.addAttribute("reservasi", reservasi);
            model.addAttribute("pageTitle", "Detail Reservasi #" + id);
            return "reservasi/detail";

        } catch (ReservasiException e) {
            redirectAttributes.addFlashAttribute("pesanError", e.getMessage());
            return "redirect:/reservasi";
        }
    }

    // =============================================================
    // GET /reservasi/edit/{id} - Form edit reservasi
    // =============================================================
    @GetMapping("/edit/{id}")
    public String formEdit(@PathVariable Long id, Model model,
                           RedirectAttributes redirectAttributes) {
        try {
            Reservasi reservasi = reservasiService.ambilReservasiById(id);
            model.addAttribute("reservasi", reservasi);
            model.addAttribute("pageTitle", "Edit Reservasi");
            model.addAttribute("aksi", "edit");
            return "reservasi/form";

        } catch (ReservasiException e) {
            redirectAttributes.addFlashAttribute("pesanError", e.getMessage());
            return "redirect:/reservasi";
        }
    }

    // =============================================================
    // POST /reservasi/edit/{id} - Proses update reservasi
    // =============================================================
    @PostMapping("/edit/{id}")
    public String prosesEdit(
            @PathVariable Long id,
            @Valid @ModelAttribute("reservasi") Reservasi reservasi,
            BindingResult bindingResult,
            Model model,
            RedirectAttributes redirectAttributes) {

        if (bindingResult.hasErrors()) {
            model.addAttribute("pageTitle", "Edit Reservasi");
            model.addAttribute("aksi", "edit");
            return "reservasi/form";
        }

        try {
            reservasiService.updateReservasi(id, reservasi);
            redirectAttributes.addFlashAttribute("pesanSukses",
                "Reservasi berhasil diperbarui!");
            return "redirect:/reservasi";

        } catch (ReservasiException e) {
            model.addAttribute("pesanError", e.getMessage());
            model.addAttribute("pageTitle", "Edit Reservasi");
            model.addAttribute("aksi", "edit");
            return "reservasi/form";

        } catch (Exception e) {
            model.addAttribute("pesanError", "Terjadi kesalahan sistem: " + e.getMessage());
            model.addAttribute("pageTitle", "Edit Reservasi");
            model.addAttribute("aksi", "edit");
            return "reservasi/form";
        }
    }

    // =============================================================
    // POST /reservasi/hapus/{id} - Hapus reservasi
    // =============================================================
    @PostMapping("/hapus/{id}")
    public String hapusReservasi(@PathVariable Long id,
                                  RedirectAttributes redirectAttributes) {
        try {
            reservasiService.hapusReservasi(id);
            redirectAttributes.addFlashAttribute("pesanSukses",
                "Reservasi #" + id + " berhasil dihapus!");

        } catch (ReservasiException e) {
            redirectAttributes.addFlashAttribute("pesanError", e.getMessage());
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("pesanError",
                "Gagal menghapus reservasi: " + e.getMessage());
        }
        return "redirect:/reservasi";
    }

    // =============================================================
    // POST /reservasi/checkout/{id} - Ubah status check-out
    // =============================================================
    @PostMapping("/checkout/{id}")
    public String checkout(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        try {
            reservasiService.ubahStatus(id, "CHECK-OUT");
            redirectAttributes.addFlashAttribute("pesanSukses",
                "Tamu berhasil di check-out!");
        } catch (ReservasiException e) {
            redirectAttributes.addFlashAttribute("pesanError", e.getMessage());
        }
        return "redirect:/reservasi";
    }

    // =============================================================
    // POST /reservasi/batal/{id} - Batalkan reservasi
    // =============================================================
    @PostMapping("/batal/{id}")
    public String batalkan(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        try {
            reservasiService.ubahStatus(id, "DIBATALKAN");
            redirectAttributes.addFlashAttribute("pesanSukses",
                "Reservasi berhasil dibatalkan.");
        } catch (ReservasiException e) {
            redirectAttributes.addFlashAttribute("pesanError", e.getMessage());
        }
        return "redirect:/reservasi";
    }
}
