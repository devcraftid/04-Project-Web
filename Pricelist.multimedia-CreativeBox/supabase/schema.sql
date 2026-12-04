-- ============================================================================
-- MULTIMEDIA CREATIVE BOX — SCHEMA DATABASE LENGKAP (IDEMPOTENT)
-- ============================================================================
-- Skrip ini aman dijalankan berulang kali di SQL Editor Supabase.
-- Mencakup seluruh tabel, kolom, kebijakan RLS, dan bucket storage yang
-- digunakan oleh website publik & panel admin.
-- ============================================================================

-- 1. Tabel Pengaturan Situs (Global Settings, Tema, Promo & Hero)
CREATE TABLE IF NOT EXISTS public.site_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hero_title TEXT NOT NULL DEFAULT 'Multimedia Creative Box',
    hero_subtitle TEXT DEFAULT '',
    wa_number TEXT DEFAULT '',
    email TEXT DEFAULT '',
    address TEXT DEFAULT '',
    facebook_url TEXT DEFAULT '',
    instagram_url TEXT DEFAULT '',
    logo_url TEXT DEFAULT '',
    hero_image_url TEXT DEFAULT '',
    map_embed_url TEXT DEFAULT '',
    primary_color TEXT DEFAULT '#f5a623',
    secondary_color TEXT DEFAULT '#1b253b',
    bg_color TEXT DEFAULT '#f8fafc',
    text_color TEXT DEFAULT '#0f172a',
    promo_active BOOLEAN DEFAULT false,
    promo_text TEXT DEFAULT 'PROMO !',
    promo_link TEXT DEFAULT '#',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pastikan kolom tambahan tersedia jika upgrade dari versi lama
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS logo_url TEXT DEFAULT '';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS hero_image_url TEXT DEFAULT '';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS map_embed_url TEXT DEFAULT '';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS primary_color TEXT DEFAULT '#f5a623';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS secondary_color TEXT DEFAULT '#1b253b';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS bg_color TEXT DEFAULT '#f8fafc';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS text_color TEXT DEFAULT '#0f172a';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS promo_active BOOLEAN DEFAULT false;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS promo_text TEXT DEFAULT 'PROMO !';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS promo_link TEXT DEFAULT '#';

-- 2. Tabel Layanan (Services)
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    icon_or_image_url TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Rental Equipment
CREATE TABLE IF NOT EXISTS public.rental_equipments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabel Klien (Clients)
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    logo_url TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabel FAQ
CREATE TABLE IF NOT EXISTS public.faqs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabel Keunggulan (Advantages)
CREATE TABLE IF NOT EXISTS public.advantages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabel Pesan Kontak (Contact Messages)
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Tabel Portofolio Proyek (Projects)
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    video_url TEXT,
    client_name TEXT,
    date_completed DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS video_url TEXT;

-- 9. Tabel Tentang Kami (About Page)
CREATE TABLE IF NOT EXISTS public.about_page (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_history TEXT,
    vision TEXT,
    mission TEXT,
    team_image_url TEXT,
    stat_1_title TEXT,
    stat_1_value TEXT,
    stat_2_title TEXT,
    stat_2_value TEXT,
    stat_3_title TEXT,
    stat_3_value TEXT,
    stat_4_title TEXT,
    stat_4_value TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.about_page ADD COLUMN IF NOT EXISTS stat_1_title TEXT;
ALTER TABLE public.about_page ADD COLUMN IF NOT EXISTS stat_1_value TEXT;
ALTER TABLE public.about_page ADD COLUMN IF NOT EXISTS stat_2_title TEXT;
ALTER TABLE public.about_page ADD COLUMN IF NOT EXISTS stat_2_value TEXT;
ALTER TABLE public.about_page ADD COLUMN IF NOT EXISTS stat_3_title TEXT;
ALTER TABLE public.about_page ADD COLUMN IF NOT EXISTS stat_3_value TEXT;
ALTER TABLE public.about_page ADD COLUMN IF NOT EXISTS stat_4_title TEXT;
ALTER TABLE public.about_page ADD COLUMN IF NOT EXISTS stat_4_value TEXT;

-- 10. Tabel Daftar Harga / Paket (Price List)
CREATE TABLE IF NOT EXISTS public.pricelist_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    subtitle TEXT,
    price TEXT,
    price_color TEXT,
    bg_color TEXT,
    ribbon TEXT,
    features JSONB DEFAULT '[]'::jsonb,
    footer TEXT,
    image_url TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Tabel Jadwal & Booking Studio (Admin Scheduling)
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_date DATE NOT NULL,
    time_slot TEXT NOT NULL,
    client_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    service_type TEXT NOT NULL,
    notes TEXT DEFAULT '',
    status TEXT DEFAULT 'confirmed',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (booking_date, time_slot)
);

-- ============================================================================
-- DATA AWAL MINIMAL (Hanya diisi jika tabel masih kosong)
-- ============================================================================

INSERT INTO public.site_settings (hero_title, hero_subtitle)
SELECT 'Multimedia Creative Box', 'Jasa Multimedia, Live Cam Multi-Camera, dan Live Streaming Profesional'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

INSERT INTO public.about_page (
    company_history, vision, mission,
    stat_1_title, stat_1_value,
    stat_2_title, stat_2_value,
    stat_3_title, stat_3_value,
    stat_4_title, stat_4_value
)
SELECT
    'Creative Box adalah penyedia layanan dokumentasi dan produksi multimedia profesional.',
    'Menjadi mitra produksi multimedia dan live streaming terpercaya di Indonesia.',
    'Memberikan kualitas visual terbaik dengan tim berpengalaman dan peralatan modern.',
    'Didirikan', '2019',
    'Klien Puas', '300+',
    'Proyek Selesai', '100+',
    'Dukungan Tim', '7/24'
WHERE NOT EXISTS (SELECT 1 FROM public.about_page);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) & POLICIES
-- ============================================================================

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rental_equipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advantages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_page ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricelist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Kebijakan Publik (Baca Konten Website)
DROP POLICY IF EXISTS "Public can view site_settings" ON public.site_settings;
CREATE POLICY "Public can view site_settings" ON public.site_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view services" ON public.services;
CREATE POLICY "Public can view services" ON public.services FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view rental_equipments" ON public.rental_equipments;
CREATE POLICY "Public can view rental_equipments" ON public.rental_equipments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view clients" ON public.clients;
CREATE POLICY "Public can view clients" ON public.clients FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view faqs" ON public.faqs;
CREATE POLICY "Public can view faqs" ON public.faqs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view advantages" ON public.advantages;
CREATE POLICY "Public can view advantages" ON public.advantages FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view projects" ON public.projects;
CREATE POLICY "Public can view projects" ON public.projects FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view about_page" ON public.about_page;
CREATE POLICY "Public can view about_page" ON public.about_page FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view pricelist_items" ON public.pricelist_items;
CREATE POLICY "Public can view pricelist_items" ON public.pricelist_items FOR SELECT USING (true);

-- Pengunjung publik hanya dapat mengirim pesan kontak
DROP POLICY IF EXISTS "Public can insert contact_messages" ON public.contact_messages;
CREATE POLICY "Public can insert contact_messages" ON public.contact_messages FOR INSERT WITH CHECK (true);

-- Kebijakan Admin (Authenticated Users)
DROP POLICY IF EXISTS "Admin can insert site_settings" ON public.site_settings;
CREATE POLICY "Admin can insert site_settings" ON public.site_settings FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update site_settings" ON public.site_settings;
CREATE POLICY "Admin can update site_settings" ON public.site_settings FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can insert services" ON public.services;
CREATE POLICY "Admin can insert services" ON public.services FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update services" ON public.services;
CREATE POLICY "Admin can update services" ON public.services FOR UPDATE USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can delete services" ON public.services;
CREATE POLICY "Admin can delete services" ON public.services FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can insert rental_equipments" ON public.rental_equipments;
CREATE POLICY "Admin can insert rental_equipments" ON public.rental_equipments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update rental_equipments" ON public.rental_equipments;
CREATE POLICY "Admin can update rental_equipments" ON public.rental_equipments FOR UPDATE USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can delete rental_equipments" ON public.rental_equipments;
CREATE POLICY "Admin can delete rental_equipments" ON public.rental_equipments FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can insert clients" ON public.clients;
CREATE POLICY "Admin can insert clients" ON public.clients FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update clients" ON public.clients;
CREATE POLICY "Admin can update clients" ON public.clients FOR UPDATE USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can delete clients" ON public.clients;
CREATE POLICY "Admin can delete clients" ON public.clients FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can insert faqs" ON public.faqs;
CREATE POLICY "Admin can insert faqs" ON public.faqs FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update faqs" ON public.faqs;
CREATE POLICY "Admin can update faqs" ON public.faqs FOR UPDATE USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can delete faqs" ON public.faqs;
CREATE POLICY "Admin can delete faqs" ON public.faqs FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can insert advantages" ON public.advantages;
CREATE POLICY "Admin can insert advantages" ON public.advantages FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update advantages" ON public.advantages;
CREATE POLICY "Admin can update advantages" ON public.advantages FOR UPDATE USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can delete advantages" ON public.advantages;
CREATE POLICY "Admin can delete advantages" ON public.advantages FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can view contact_messages" ON public.contact_messages;
CREATE POLICY "Admin can view contact_messages" ON public.contact_messages FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can delete contact_messages" ON public.contact_messages;
CREATE POLICY "Admin can delete contact_messages" ON public.contact_messages FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can insert projects" ON public.projects;
CREATE POLICY "Admin can insert projects" ON public.projects FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update projects" ON public.projects;
CREATE POLICY "Admin can update projects" ON public.projects FOR UPDATE USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can delete projects" ON public.projects;
CREATE POLICY "Admin can delete projects" ON public.projects FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can insert about_page" ON public.about_page;
CREATE POLICY "Admin can insert about_page" ON public.about_page FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update about_page" ON public.about_page;
CREATE POLICY "Admin can update about_page" ON public.about_page FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can insert pricelist_items" ON public.pricelist_items;
CREATE POLICY "Admin can insert pricelist_items" ON public.pricelist_items FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update pricelist_items" ON public.pricelist_items;
CREATE POLICY "Admin can update pricelist_items" ON public.pricelist_items FOR UPDATE USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can delete pricelist_items" ON public.pricelist_items;
CREATE POLICY "Admin can delete pricelist_items" ON public.pricelist_items FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can select bookings" ON public.bookings;
CREATE POLICY "Admin can select bookings" ON public.bookings FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can insert bookings" ON public.bookings;
CREATE POLICY "Admin can insert bookings" ON public.bookings FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can update bookings" ON public.bookings;
CREATE POLICY "Admin can update bookings" ON public.bookings FOR UPDATE USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin can delete bookings" ON public.bookings;
CREATE POLICY "Admin can delete bookings" ON public.bookings FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================================================
-- STORAGE BUCKET (public_assets)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('public_assets', 'public_assets', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Access" ON storage.objects;
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'public_assets');

DROP POLICY IF EXISTS "Admin Upload Access" ON storage.objects;
CREATE POLICY "Admin Upload Access"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'public_assets' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Update Access" ON storage.objects;
CREATE POLICY "Admin Update Access"
ON storage.objects FOR UPDATE
USING (bucket_id = 'public_assets' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Delete Access" ON storage.objects;
CREATE POLICY "Admin Delete Access"
ON storage.objects FOR DELETE
USING (bucket_id = 'public_assets' AND auth.role() = 'authenticated');
