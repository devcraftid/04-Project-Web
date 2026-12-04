# Rencana Implementasi - Aplikasi Reservasi Hotel UAS

## Struktur Proyek
```
ReservasiHotelUAS/
├── pom.xml
└── src/
    └── main/
        ├── java/
        │   └── com/hotel/reservasi/
        │       ├── ReservasiHotelApplication.java  (Main)
        │       ├── model/
        │       │   └── Reservasi.java              (Entity/Model)
        │       ├── repository/
        │       │   └── ReservasiRepository.java    (JPA Repository)
        │       ├── service/
        │       │   └── ReservasiService.java       (Business Logic)
        │       ├── controller/
        │       │   └── ReservasiController.java    (Web Controller)
        │       └── exception/
        │           └── ReservasiException.java     (Custom Exception)
        └── resources/
            ├── application.properties              (DB Config)
            ├── static/
            │   └── css/
            │       └── style.css                   (Custom CSS)
            └── templates/
                ├── layout.html                     (Base Layout)
                ├── index.html                      (Dashboard)
                ├── form.html                       (Form Tambah/Edit)
                └── detail.html                     (Detail Reservasi)
```
