-- ============================================================================
-- Migration 006: Seed Kategori & Contoh Menu Waroeng RCM Kang Abuy
-- Opsional: Jalankan di Supabase SQL Editor untuk mengisi data menu awal
-- ============================================================================

-- 1. Masukkan 5 Kategori Utama (Idempoten)
INSERT INTO public.categories (name, description)
VALUES
    ('Paket Juara', 'Paket nasi lengkap dengan lauk utama, tahu/tempe, sambal, dan lalapan'),
    ('Menu Spesial', 'Hidangan khas racikan andalan Waroeng RCM Kang Abuy'),
    ('Lauk Satuan', 'Pilihan ayam, bebek, lele, dan lauk goreng/bakar tanpa nasi'),
    ('Minuman', 'Aneka minuman dingin dan hangat penyegar dahaga'),
    ('Pelengkap & Sambal', 'Tambahan nasi, tahu, tempe, lalapan, kerupuk, dan aneka sambal')
ON CONFLICT (name) DO NOTHING;

-- 2. Masukkan Contoh Menu per Kategori (Hanya jika nama menu belum ada)
WITH cat AS (
    SELECT id, name FROM public.categories
),
seed_products (category_name, name, description, price, is_available, is_recommended) AS (
    VALUES
        -- Paket Juara
        ('Paket Juara', 'Paket Ayam Goreng Kremes', 'Nasi hangat, ayam goreng kremes renyah, tahu, tempe, sambal, dan lalapan segar.', 22000, true, true),
        ('Paket Juara', 'Paket Ayam Bakar Madu', 'Nasi hangat, ayam bakar bumbu madu manis gurih, tahu, tempe, sambal, dan lalapan.', 24000, true, true),
        ('Paket Juara', 'Paket Lele Goreng Garing', 'Nasi hangat, lele goreng garing, tahu, tempe, sambal terasi, dan lalapan.', 18000, true, false),
        ('Paket Juara', 'Paket Bebek Goreng Spesial', 'Nasi hangat, bebek goreng empuk bumbu rempah, sambal korek, dan lalapan.', 32000, true, true),
        ('Paket Juara', 'Paket Nila Bakar / Goreng', 'Nasi hangat, ikan nila pilihan bakar atau goreng, sambal kecap/terasi, dan lalapan.', 25000, true, false),

        -- Menu Spesial
        ('Menu Spesial', 'Nasi Goreng Spesial Kang Abuy', 'Nasi goreng bumbu racikan khas Kang Abuy dengan suwiran ayam, telur, dan kerupuk.', 20000, true, true),
        ('Menu Spesial', 'Ayam Penyet Sambal Korek', 'Ayam goreng empuk dipenyet dengan sambal korek pedas mantap dan lalapan.', 23000, true, false),
        ('Menu Spesial', 'Soto Daging Nusantara', 'Kuah soto gurih berempah dengan potongan daging sapi empuk dan emping.', 28000, true, false),
        ('Menu Spesial', 'Cah Kangkung Terasi', 'Tumis kangkung segar dengan bumbu terasi gurih.', 12000, true, false),

        -- Lauk Satuan
        ('Lauk Satuan', 'Ayam Goreng Kremes (Satuan)', 'Potongan ayam goreng kremes gurih tanpa nasi.', 16000, true, false),
        ('Lauk Satuan', 'Ayam Bakar (Satuan)', 'Potongan ayam bakar bumbu manis gurih tanpa nasi.', 18000, true, false),
        ('Lauk Satuan', 'Bebek Goreng (Satuan)', 'Bebek goreng empuk bumbu rempah tanpa nasi.', 26000, true, false),
        ('Lauk Satuan', 'Lele Goreng (Satuan)', 'Lele goreng garing tanpa nasi.', 12000, true, false),
        ('Lauk Satuan', 'Telur Dadar / Ceplok', 'Telur goreng dadar atau ceplok hangat.', 6000, true, false),

        -- Minuman
        ('Minuman', 'Es Teh Manis', 'Teh manis dingin segar pelepas dahaga.', 5000, true, true),
        ('Minuman', 'Es Teh Tawar', 'Teh tawar dingin segar.', 3000, true, false),
        ('Minuman', 'Es Jeruk Peras', 'Perasan jeruk segar dengan es batu.', 8000, true, false),
        ('Minuman', 'Es Lemon Tea', 'Perpaduan teh dan lemon segar.', 9000, true, false),
        ('Minuman', 'Kopi Hitam / Kopi Susu', 'Seduhan kopi hangat nikmat.', 7000, true, false),
        ('Minuman', 'Air Mineral', 'Air mineral botol dingin atau biasa.', 4000, true, false),

        -- Pelengkap & Sambal
        ('Pelengkap & Sambal', 'Nasi Putih Hangat', 'Satu porsi nasi putih pulen hangat.', 5000, true, false),
        ('Pelengkap & Sambal', 'Tahu / Tempe Goreng (2 pcs)', 'Dua potong tahu atau tempe goreng gurih.', 5000, true, false),
        ('Pelengkap & Sambal', 'Sambal Terasi / Korek', 'Porsi tambahan sambal segar pilihan.', 4000, true, false),
        ('Pelengkap & Sambal', 'Kol Goreng / Terong Goreng', 'Pelengkap sayur goreng gurih.', 6000, true, false),
        ('Pelengkap & Sambal', 'Kerupuk', 'Kerupuk renyah pelengkap makan.', 2000, true, false)
)
INSERT INTO public.products (category_id, name, description, price, is_available, is_recommended)
SELECT c.id, sp.name, sp.description, sp.price, sp.is_available, sp.is_recommended
FROM seed_products sp
JOIN cat c ON c.name = sp.category_name
WHERE NOT EXISTS (
    SELECT 1 FROM public.products p WHERE p.name = sp.name
);
