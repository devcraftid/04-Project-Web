package com.hotel.reservasi.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Controller untuk halaman utama
 * Redirect ke halaman reservasi
 */
@Controller
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "redirect:/reservasi";
    }
}
