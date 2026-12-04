-- ============================================================================
-- Migration 003: Grant Table Privileges untuk role anon & authenticated
-- Jalankan script ini di Supabase SQL Editor untuk memperbaiki error 42501
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Hak akses tabel untuk publik (anon) — dibatasi lebih lanjut oleh RLS
GRANT SELECT ON public.categories TO anon;
GRANT SELECT ON public.products TO anon;

-- Hak akses tabel untuk admin terautentikasi (authenticated) — dibatasi oleh RLS is_admin()
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tables TO authenticated;
GRANT SELECT, UPDATE ON public.orders TO authenticated;
GRANT SELECT ON public.order_items TO authenticated;
GRANT SELECT ON public.payments TO authenticated;
