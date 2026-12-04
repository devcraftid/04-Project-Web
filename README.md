<div align="center">

# 04-Project-Web

**Kumpulan Proyek Pengembangan Web, Sistem Informasi, E-Commerce, & Aplikasi Full-Stack**

<p>
  <img src="https://img.shields.io/badge/Repository-04--Project--Web-0D1117?style=for-the-badge&logo=github&logoColor=white" alt="Repository" />
  <img src="https://img.shields.io/badge/Maintainer-devcraftid-1F6FEB?style=for-the-badge&logo=git&logoColor=white" alt="Maintainer" />
  <img src="https://img.shields.io/badge/Projects-13_Active_Web_Apps-238636?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Projects" />
</p>

<p>
  <img src="https://skillicons.dev/icons?i=html,css,js,ts,react,vite,tailwind,supabase,java,spring,maven,mysql,vercel,git" alt="Tech Stack" />
</p>

</div>

---

## Arsitektur & Peta Proyek

```mermaid
flowchart LR
    ROOT["04-Project-Web"] --> ORG["Komunitas & Event"]
    ROOT --> BIZ["Bisnis, UMKM & POS"]
    ROOT --> SYS["Sistem Informasi & Personal"]

    ORG --> O1["Family-gathering"]
    ORG --> O2["Family-gathering-Waringin"]
    ORG --> O3["KarangTaruna"]
    ORG --> O4["KarangTaruna-BinaPemuda"]

    BIZ --> B1["homecare"]
    BIZ --> B2["Pricelist.multimedia-CreativeBox"]
    BIZ --> B3["ReffIng"]
    BIZ --> B4["Waringin-Store"]
    BIZ --> B5["sistem-pemesanan-waroeng-rcm"]
    BIZ --> B6["WaroengRcm-KangAbuy"]

    SYS --> S1["Reservasi_Hotel"]
    SYS --> S2["System-Data"]
    SYS --> S3["our-journey"]
```

---

## Daftar Proyek Web

| Direktori | Tech Stack | Kategori | Deskripsi Singkat |
| :--- | :--- | :--- | :--- |
| [Family-gathering](Family-gathering/) | ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | Event & Portal | Portal Family Gathering Kampoeng Waringin ke Kawah Putih (denah bus 59 seat real-time, absensi QR, rundown, laporan) |
| [Family-gathering-Waringin](Family-gathering-Waringin/) | ![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | Event & Manajemen | Web manajemen Family Gathering Kp. Waringin ke Bandung berbasis role-based access (Admin & Publik) |
| [homecare](homecare/) | ![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | Landing & Booking | Landing page & pemesanan layanan pijat bersertifikat HomeCare terhubung ke WhatsApp & Supabase Realtime |
| [KarangTaruna](KarangTaruna/) | ![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TS-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | Organisasi & CMS | Sistem informasi Karang Taruna (keanggotaan, persuratan, keuangan, donasi, BUMKT, inventaris, voting) |
| [KarangTaruna-BinaPemuda](KarangTaruna-BinaPemuda/) | ![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TS-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | Organisasi & Portal | Portal informasi & dashboard organisasi Karang Taruna Bina Pemuda (pengumuman, lomba, keuangan, galeri, audit) |
| [our-journey](our-journey/) | ![JS](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | Personal Space | Web ruang privat multi-halaman (story, calendar, finance, capsule, dreams, wedding, simulator) dengan Supabase RLS |
| [Pricelist.multimedia-CreativeBox](Pricelist.multimedia-CreativeBox/) | ![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=flat-square&logo=vite&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | Agency & CMS | Website & CMS untuk Multimedia Creative Box (pricelist produksi multimedia, live cam, streaming, sewa alat) |
| [ReffIng](ReffIng/) | ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | Jasa & Tracking | Portal layanan service printer & isi ulang tinta REFF INK (CMS, tracking nomor nota, sparepart) |
| [Reservasi_Hotel](Reservasi_Hotel/) | ![Spring Boot](https://img.shields.io/badge/Spring_Boot_3.2-6DB33F?style=flat-square&logo=springboot&logoColor=white) ![Java](https://img.shields.io/badge/Java_21-ED8B00?style=flat-square&logo=openjdk&logoColor=white) ![MariaDB](https://img.shields.io/badge/MariaDB-003545?style=flat-square&logo=mariadb&logoColor=white) | Enterprise Web | Aplikasi reservasi kamar Hotel Grand Pamulang menggunakan Spring Boot, Thymeleaf, MariaDB, dan Maven |
| [sistem-pemesanan-waroeng-rcm](sistem-pemesanan-waroeng-rcm/) | ![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | F&B / POS | Sistem pemesanan makanan (Dine-in QR & Takeaway) dan kasir untuk Waroeng RCM Kang Abuy |
| [System-Data](System-Data/) | ![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TS-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | Workspace & Data | Aplikasi manajemen folder kerja, spreadsheet editor, monitoring, audit log, dan kolaborasi tim ("Web Kerja") |
| [Waringin-Store](Waringin-Store/) | ![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TS-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | E-Commerce | Marketplace multi-vendor (Customer, Seller, Admin) dengan katalog produk/jasa, checkout bank/QRIS, dan RLS |
| [WaroengRcm-KangAbuy](WaroengRcm-KangAbuy/) | ![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black) ![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=black) | F&B / POS | Menu digital & POS berbasis QR Code untuk Waroeng RCM lengkap dengan dokumentasi KP |

---

## Rincian Isi Folder & File Utama

<details>
<summary><b>Detail Struktur per Proyek di <code>04-Project-Web</code></b></summary>

1. **[Family-gathering](Family-gathering/)**: `index.html`, `admin.html`, `css/`, `js/`, `img/`, `supabase/`, `vercel.json`, `README.md`.
2. **[Family-gathering-Waringin](Family-gathering-Waringin/)**: `index.html`, `api/`, `supabase_schema.sql`, `config.example.js`, `.env.example`, `vercel.json`, `README.md`.
3. **[homecare](homecare/)**: `index.html`, `package.json`, `vite.config.js`, `src/`, `public/`, `supabase/`, `.env.example`, `vercel.json`, `README.md`.
4. **[KarangTaruna](KarangTaruna/)**: `index.html`, `package.json`, `vite.config.ts`, `tailwind.config.cjs`, `src/`, `public/`, `supabase/`, `.env.example`, `vercel.json`, `README.md`.
5. **[KarangTaruna-BinaPemuda](KarangTaruna-BinaPemuda/)**: `index.html`, `package.json`, `vite.config.ts`, `components.json`, `src/` (`config/supabase.ts`, `features/announcements`, `features/audit`, `features/auth`, `features/competitions`, `features/finance`, `features/gallery`, `features/sponsors`, `pages/dashboard`, `pages/public`), `supabase/`, `README.md`.
6. **[our-journey](our-journey/)**: Halaman multi-page (`index.html`, `activity.html`, `archive.html`, `calendar.html`, `capsule.html`, `dreams.html`, `finance.html`, `house.html`, `lab.html`, `overview.html`, `places.html`, `private.html`, `profile.html`, `quest.html`, `security.html`, `settings.html`, `showcase.html`, `simulator.html`, `story.html`, `wedding.html`, `wrapped.html`), `assets/`, `database/`, `scripts/`, `vercel.json`, `README.md`.
7. **[Pricelist.multimedia-CreativeBox](Pricelist.multimedia-CreativeBox/)**: `index.html`, `package.json`, `vite.config.js`, `src/`, `public/`, `supabase/`, `.env.example`, `vercel.json`, `README.md`.
8. **[ReffIng](ReffIng/)**: Multi-page Vite (`index.html`, `layanan.html`, `harga.html`, `promo.html`, `tracking.html`, `galeri.html`, `faq.html`, `tentang.html`), `admin/`, `src/`, `supabase/`, `vite.config.js`, `.env.example`, `README.md`.
9. **[Reservasi_Hotel](Reservasi_Hotel/)**: `pom.xml`, `src/`, `database/`, `Screenshot.png`, `README.md`.
10. **[sistem-pemesanan-waroeng-rcm](sistem-pemesanan-waroeng-rcm/)**: `index.html`, `package.json`, `vite.config.js`, `src/`, `public/`, `supabase/`, `DOKUMENTASI_PROYEK.md`, `vercel.json`, `README.md`.
11. **[System-Data](System-Data/)**: `index.html`, `package.json`, `vite.config.ts`, `components.json`, `src/` (`context/AuthContext.tsx`, `layouts/`, `lib/supabase.ts`, `lib/audit.ts`, `pages/Dashboard.tsx`, `pages/Folder.tsx`, `pages/SpreadsheetEditor.tsx`, `pages/Monitoring.tsx`, `pages/Team.tsx`, `worker.ts`), `supabase/`, `README.md`.
12. **[Waringin-Store](Waringin-Store/)**: `index.html`, `package.json`, `vite.config.ts`, `src/`, `public/`, `supabase/`, `.env.example`, `vercel.json`, `README.md`.
13. **[WaroengRcm-KangAbuy](WaroengRcm-KangAbuy/)**: `index.html`, `activity.html`, `usecase.html`, `laporan-kp.html`, `Laporankerjapraktek.docx`, `package.json`, `vite.config.js`, `src/`, `public/`, `scripts/`, `supabase/`, `DEPLOY.md`, `vercel.json`, `README.md`.

</details>

---

<div align="center">

Maintained by **Fadel Ripai** (`devcraftid`)

</div>
