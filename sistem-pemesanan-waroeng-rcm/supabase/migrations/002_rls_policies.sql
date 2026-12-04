-- ============================================================================
-- Migration 002: Row Level Security (RLS), Storage Bucket & Realtime
-- Project: Waroeng RCM Kang Abuy (db_waroeng_rcm)
-- ============================================================================

-- ============================================================================
-- 1. AKTIFKAN RLS PADA SELURUH TABEL
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 2. KEBIJAKAN RLS PER TABEL
-- ============================================================================

-- PROFILES: Admin hanya bisa membaca & mengubah profilnya sendiri
CREATE POLICY "Admin can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (id = auth.uid() AND public.is_admin());

CREATE POLICY "Admin can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid() AND public.is_admin())
WITH CHECK (id = auth.uid() AND public.is_admin());

-- CATEGORIES: Publik hanya membaca; Admin kelola penuh
CREATE POLICY "Public can view categories"
ON public.categories FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Admin can manage categories"
ON public.categories FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- PRODUCTS: Publik hanya membaca menu yang tersedia; Admin kelola penuh
CREATE POLICY "Public can view available products"
ON public.products FOR SELECT
TO anon
USING (is_available = true);

CREATE POLICY "Admin can view all products"
ON public.products FOR SELECT
TO authenticated
USING (public.is_admin());

CREATE POLICY "Admin can insert products"
ON public.products FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update products"
ON public.products FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete products"
ON public.products FOR DELETE
TO authenticated
USING (public.is_admin());

-- TABLES: Publik tidak membaca langsung (gunakan RPC validate_table_qr); Admin kelola penuh
CREATE POLICY "Admin can manage tables"
ON public.tables FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ORDERS: Publik membuat pesanan via RPC create_customer_order & cek status via get_order_status
-- Admin dapat membaca dan memperbarui status pesanan
CREATE POLICY "Admin can view all orders"
ON public.orders FOR SELECT
TO authenticated
USING (public.is_admin());

CREATE POLICY "Admin can update orders"
ON public.orders FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ORDER ITEMS: Hanya Admin yang dapat membaca langsung; publik membaca via get_order_status
CREATE POLICY "Admin can view all order items"
ON public.order_items FOR SELECT
TO authenticated
USING (public.is_admin());

-- PAYMENTS: Hanya Admin yang dapat membaca; insert via RPC process_order_payment
CREATE POLICY "Admin can view all payments"
ON public.payments FOR SELECT
TO authenticated
USING (public.is_admin());

-- ============================================================================
-- 3. HAK AKSES TABEL (GRANT) & EKSEKUSI FUNGSI RPC
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.categories TO anon;
GRANT SELECT ON public.products TO anon;

GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tables TO authenticated;
GRANT SELECT, UPDATE ON public.orders TO authenticated;
GRANT SELECT ON public.order_items TO authenticated;
GRANT SELECT ON public.payments TO authenticated;

GRANT EXECUTE ON FUNCTION public.validate_table_qr(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_customer_order(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_order_status(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.process_order_payment(UUID, TEXT, NUMERIC) TO authenticated;

-- ============================================================================
-- 4. SUPABASE STORAGE BUCKET: products
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

-- Publik boleh melihat foto menu di bucket products
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'products');

-- Hanya admin terautentikasi yang boleh upload, update, dan hapus foto menu
CREATE POLICY "Admin can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'products' AND public.is_admin());

CREATE POLICY "Admin can update product images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'products' AND public.is_admin())
WITH CHECK (bucket_id = 'products' AND public.is_admin());

CREATE POLICY "Admin can delete product images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'products' AND public.is_admin());

-- ============================================================================
-- 5. SUPABASE REALTIME
-- ============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
