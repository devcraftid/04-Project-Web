-- ============================================================
-- 001_homecare_schema.sql
-- Clean Database Schema for HomeCare (Direct-to-WhatsApp)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. SERVICES (Layanan & Tarif)
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    duration INTEGER NOT NULL CHECK (duration > 0),
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. GALLERY (Dokumentasi Suasana)
CREATE TABLE IF NOT EXISTS public.gallery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TESTIMONIALS (Testimoni Pelanggan)
CREATE TABLE IF NOT EXISTS public.testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    is_approved BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. BUSINESS SETTINGS (Pengaturan Usaha)
CREATE TABLE IF NOT EXISTS public.business_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_name TEXT NOT NULL DEFAULT 'HomeCare',
    logo_url TEXT,
    owner_photo TEXT,
    description TEXT,
    whatsapp_number TEXT NOT NULL DEFAULT '6287760574835',
    address TEXT,
    service_area TEXT,
    opening_hours JSONB NOT NULL DEFAULT '{"open": "09:00", "close": "21:00"}'::jsonb,
    operating_days JSONB NOT NULL DEFAULT '["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]'::jsonb,
    social_media JSONB NOT NULL DEFAULT '{"instagram": "", "facebook": "", "tiktok": ""}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_services_slug ON public.services (slug);
CREATE INDEX IF NOT EXISTS idx_services_active ON public.services (is_active);
CREATE INDEX IF NOT EXISTS idx_testimonials_approved ON public.testimonials (is_approved);

-- RLS Policies (Public Read Only)
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active services" ON public.services;
CREATE POLICY "Public can read active services"
ON public.services FOR SELECT
USING (is_active = TRUE);

DROP POLICY IF EXISTS "Public can read gallery" ON public.gallery;
CREATE POLICY "Public can read gallery"
ON public.gallery FOR SELECT
USING (TRUE);

DROP POLICY IF EXISTS "Public can read approved testimonials" ON public.testimonials;
CREATE POLICY "Public can read approved testimonials"
ON public.testimonials FOR SELECT
USING (is_approved = TRUE);

DROP POLICY IF EXISTS "Public can read business_settings" ON public.business_settings;
CREATE POLICY "Public can read business_settings"
ON public.business_settings FOR SELECT
USING (TRUE);

-- Storage Buckets
INSERT INTO storage.buckets (id, name, public)
VALUES
    ('services', 'services', TRUE),
    ('gallery', 'gallery', TRUE),
    ('settings', 'settings', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read access for massage media" ON storage.objects;
CREATE POLICY "Public read access for massage media"
ON storage.objects FOR SELECT
USING (bucket_id IN ('services', 'gallery', 'settings'));

-- Default Business Settings (1 row)
INSERT INTO public.business_settings (
    business_name,
    owner_photo,
    description,
    whatsapp_number,
    address,
    service_area,
    opening_hours,
    operating_days
)
SELECT
    'HomeCare',
    '/images/owner-photo.jpg',
    'Pijat relaksasi untuk melancarkan peredaran darah dan membuat badan lebih bugar dan segar, tidur pun lebih lelap.',
    '6287760574835',
    'Tangerang Selatan — PPHV+5MF Pondok Betung, South Tangerang City, Banten',
    'Jakarta Selatan, Jakarta barat, Tangerang, tangerang selatan',
    '{"open": "09:00", "close": "21:00"}'::jsonb,
    '["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.business_settings);

-- Enable Supabase Realtime
DO $$
DECLARE
    t TEXT;
    tables TEXT[] := ARRAY['services', 'gallery', 'testimonials', 'business_settings'];
BEGIN
    FOREACH t IN ARRAY tables
    LOOP
        BEGIN
            EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', t);
        EXCEPTION
            WHEN duplicate_object THEN NULL;
        END;
    END LOOP;
END $$;
