-- ============================================================================
-- WARINGIN STORE — SCHEMA DATABASE LENGKAP (IDEMPOTENT)
-- ============================================================================
-- Jalankan di SQL Editor Supabase untuk menyiapkan seluruh tabel dan
-- kebijakan Row Level Security (RLS) yang digunakan aplikasi.
-- ============================================================================

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  role TEXT CHECK (role IN ('admin', 'seller', 'customer')) DEFAULT 'customer',
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Shops Table
CREATE TABLE IF NOT EXISTS public.shops (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  logo_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  parent_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  icon_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Products Table
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  product_type TEXT CHECK (product_type IN ('physical', 'digital', 'service')),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  price DECIMAL(12, 2) NOT NULL DEFAULT 0,
  discount_percentage INTEGER NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  status TEXT CHECK (status IN ('active', 'draft', 'archived')) DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Product Images Table
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  shop_id UUID REFERENCES public.shops(id) ON DELETE SET NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'paid', 'shipped', 'completed', 'cancelled')) DEFAULT 'pending',
  payment_method TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Order Items Table
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  price_at_time DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Wishlists Table
CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(customer_id, product_id)
);

-- 9. User Addresses Table
CREATE TABLE IF NOT EXISTS public.user_addresses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  full_address TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Site Settings Table (Pembayaran Rekening Bank & QRIS Admin)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bank_name TEXT DEFAULT '',
  bank_account_number TEXT DEFAULT '',
  bank_account_name TEXT DEFAULT '',
  qris_image_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) & POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can insert their own profile." ON public.profiles;
CREATE POLICY "Users can insert their own profile." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update own profile." ON public.profiles;
CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Shops
DROP POLICY IF EXISTS "Public shops are viewable by everyone." ON public.shops;
CREATE POLICY "Public shops are viewable by everyone." ON public.shops FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can insert their own shop." ON public.shops;
CREATE POLICY "Users can insert their own shop." ON public.shops FOR INSERT WITH CHECK (auth.uid() = owner_id);
DROP POLICY IF EXISTS "Users can update their own shop." ON public.shops;
CREATE POLICY "Users can update their own shop." ON public.shops FOR UPDATE USING (auth.uid() = owner_id);

-- Categories
DROP POLICY IF EXISTS "Public categories are viewable by everyone." ON public.categories;
CREATE POLICY "Public categories are viewable by everyone." ON public.categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins can insert categories." ON public.categories;
CREATE POLICY "Admins can insert categories." ON public.categories FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Admins can update categories." ON public.categories;
CREATE POLICY "Admins can update categories." ON public.categories FOR UPDATE USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Admins can delete categories." ON public.categories;
CREATE POLICY "Admins can delete categories." ON public.categories FOR DELETE USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Products
DROP POLICY IF EXISTS "Active products are viewable by everyone." ON public.products;
CREATE POLICY "Active products are viewable by everyone." ON public.products FOR SELECT USING (status = 'active');
DROP POLICY IF EXISTS "Sellers can view their own products." ON public.products;
CREATE POLICY "Sellers can view their own products." ON public.products FOR SELECT USING (EXISTS (SELECT 1 FROM public.shops WHERE shops.id = shop_id AND shops.owner_id = auth.uid()));
DROP POLICY IF EXISTS "Sellers can insert their own products." ON public.products;
CREATE POLICY "Sellers can insert their own products." ON public.products FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.shops WHERE shops.id = shop_id AND shops.owner_id = auth.uid()));
DROP POLICY IF EXISTS "Sellers can update their own products." ON public.products;
CREATE POLICY "Sellers can update their own products." ON public.products FOR UPDATE USING (EXISTS (SELECT 1 FROM public.shops WHERE shops.id = shop_id AND shops.owner_id = auth.uid()));
DROP POLICY IF EXISTS "Sellers can delete their own products." ON public.products;
CREATE POLICY "Sellers can delete their own products." ON public.products FOR DELETE USING (EXISTS (SELECT 1 FROM public.shops WHERE shops.id = shop_id AND shops.owner_id = auth.uid()));

-- Product Images
DROP POLICY IF EXISTS "Product images are viewable by everyone." ON public.product_images;
CREATE POLICY "Product images are viewable by everyone." ON public.product_images FOR SELECT USING (true);
DROP POLICY IF EXISTS "Sellers can insert product images." ON public.product_images;
CREATE POLICY "Sellers can insert product images." ON public.product_images FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.products p JOIN public.shops s ON p.shop_id = s.id WHERE p.id = product_id AND s.owner_id = auth.uid()));
DROP POLICY IF EXISTS "Sellers can update product images." ON public.product_images;
CREATE POLICY "Sellers can update product images." ON public.product_images FOR UPDATE USING (EXISTS (SELECT 1 FROM public.products p JOIN public.shops s ON p.shop_id = s.id WHERE p.id = product_id AND s.owner_id = auth.uid()));
DROP POLICY IF EXISTS "Sellers can delete product images." ON public.product_images;
CREATE POLICY "Sellers can delete product images." ON public.product_images FOR DELETE USING (EXISTS (SELECT 1 FROM public.products p JOIN public.shops s ON p.shop_id = s.id WHERE p.id = product_id AND s.owner_id = auth.uid()));

-- Orders
DROP POLICY IF EXISTS "Customers can insert their own orders." ON public.orders;
CREATE POLICY "Customers can insert their own orders." ON public.orders FOR INSERT WITH CHECK (auth.uid() = customer_id);
DROP POLICY IF EXISTS "Customers can view their own orders." ON public.orders;
CREATE POLICY "Customers can view their own orders." ON public.orders FOR SELECT USING (auth.uid() = customer_id);
DROP POLICY IF EXISTS "Sellers can view orders for their shop." ON public.orders;
CREATE POLICY "Sellers can view orders for their shop." ON public.orders FOR SELECT USING (EXISTS (SELECT 1 FROM public.shops WHERE shops.id = shop_id AND shops.owner_id = auth.uid()));
DROP POLICY IF EXISTS "Sellers can update orders for their shop." ON public.orders;
CREATE POLICY "Sellers can update orders for their shop." ON public.orders FOR UPDATE USING (EXISTS (SELECT 1 FROM public.shops WHERE shops.id = shop_id AND shops.owner_id = auth.uid()));

-- Order Items
DROP POLICY IF EXISTS "Customers can insert order items for their own orders." ON public.order_items;
CREATE POLICY "Customers can insert order items for their own orders." ON public.order_items FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_id AND orders.customer_id = auth.uid()));
DROP POLICY IF EXISTS "Customers can view their own order items." ON public.order_items;
CREATE POLICY "Customers can view their own order items." ON public.order_items FOR SELECT USING (EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_id AND orders.customer_id = auth.uid()));
DROP POLICY IF EXISTS "Sellers can view order items for their shop's orders." ON public.order_items;
CREATE POLICY "Sellers can view order items for their shop's orders." ON public.order_items FOR SELECT USING (EXISTS (SELECT 1 FROM public.orders JOIN public.shops ON orders.shop_id = shops.id WHERE order_items.order_id = orders.id AND shops.owner_id = auth.uid()));

-- Wishlists & User Addresses
DROP POLICY IF EXISTS "Customers can manage their wishlists." ON public.wishlists;
CREATE POLICY "Customers can manage their wishlists." ON public.wishlists FOR ALL USING (auth.uid() = customer_id);
DROP POLICY IF EXISTS "Customers can manage their addresses." ON public.user_addresses;
CREATE POLICY "Customers can manage their addresses." ON public.user_addresses FOR ALL USING (auth.uid() = customer_id);

-- Site Settings
DROP POLICY IF EXISTS "Public site settings are viewable by everyone." ON public.site_settings;
CREATE POLICY "Public site settings are viewable by everyone." ON public.site_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins can manage site settings." ON public.site_settings;
CREATE POLICY "Admins can manage site settings." ON public.site_settings FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
