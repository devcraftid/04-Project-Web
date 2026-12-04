-- ============================================================================
-- Migration 012: Manajemen Stok Menu (Otomatis Berkurang Saat Pemesanan)
-- Project: Waroeng RCM Kang Abuy (db_waroeng_rcm)
-- ============================================================================

-- 1. Tambah kolom stock pada tabel products
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS stock INTEGER NOT NULL DEFAULT 50 CHECK (stock >= 0);

-- Pastikan produk yang tidak tersedia memiliki stok atau tetap sinkron
UPDATE public.products
SET stock = 0
WHERE is_available = false AND stock > 0;

-- 2. Izinkan publik membaca seluruh produk agar menu yang habis tetap tampil dengan label "Habis"
DROP POLICY IF EXISTS "Public can view available products" ON public.products;
CREATE POLICY "Public can view products"
ON public.products FOR SELECT
TO anon
USING (true);

-- Hapus versi lama (6 parameter) agar tidak terjadi overload fungsi
DROP FUNCTION IF EXISTS public.create_customer_order(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB);

-- 3. Perbarui RPC create_customer_order untuk validasi & potong stok secara atomik
CREATE OR REPLACE FUNCTION public.create_customer_order(
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_order_type TEXT,
    p_qr_token TEXT DEFAULT NULL,
    p_notes TEXT DEFAULT NULL,
    p_items JSONB DEFAULT '[]'::JSONB,
    p_payment_method TEXT DEFAULT 'tunai',
    p_payment_proof_url TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_table_id UUID := NULL;
    v_table_number TEXT := NULL;
    v_order_id UUID;
    v_order_number TEXT;
    v_total_amount NUMERIC(12, 2) := 0;
    v_item JSONB;
    v_product RECORD;
    v_qty INTEGER;
    v_item_notes TEXT;
    v_subtotal NUMERIC(12, 2);
BEGIN
    IF COALESCE(TRIM(p_customer_name), '') = '' THEN
        RAISE EXCEPTION 'Nama pelanggan wajib diisi';
    END IF;

    IF COALESCE(TRIM(p_customer_phone), '') = '' THEN
        RAISE EXCEPTION 'Nomor WhatsApp wajib diisi';
    END IF;

    IF p_order_type NOT IN ('dine_in', 'takeaway') THEN
        RAISE EXCEPTION 'Jenis pesanan tidak valid';
    END IF;

    IF p_payment_method NOT IN ('tunai', 'qris') THEN
        RAISE EXCEPTION 'Metode pembayaran tidak valid';
    END IF;

    IF p_payment_method = 'qris' AND COALESCE(TRIM(p_payment_proof_url), '') = '' THEN
        RAISE EXCEPTION 'Bukti transfer QRIS wajib diunggah';
    END IF;

    IF jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Keranjang pesanan tidak boleh kosong';
    END IF;

    IF p_order_type = 'dine_in' THEN
        IF COALESCE(TRIM(p_qr_token), '') = '' THEN
            RAISE EXCEPTION 'Token QR meja wajib disertakan untuk Dine-in';
        END IF;

        SELECT t.id, t.table_number
        INTO v_table_id, v_table_number
        FROM public.tables t
        WHERE t.qr_token = p_qr_token
          AND t.status <> 'inactive'
        LIMIT 1;

        IF v_table_id IS NULL THEN
            RAISE EXCEPTION 'Meja tidak ditemukan atau sedang tidak aktif';
        END IF;
    END IF;

    -- Kunci baris produk, cek ketersediaan & stok, lalu hitung total
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_qty := (v_item->>'quantity')::INTEGER;
        IF v_qty IS NULL OR v_qty <= 0 THEN
            RAISE EXCEPTION 'Jumlah item harus lebih dari 0';
        END IF;

        SELECT p.id, p.name, p.price, p.is_available, p.stock
        INTO v_product
        FROM public.products p
        WHERE p.id = (v_item->>'product_id')::UUID
        FOR UPDATE;

        IF v_product.id IS NULL THEN
            RAISE EXCEPTION 'Produk tidak ditemukan';
        END IF;

        IF NOT v_product.is_available OR v_product.stock <= 0 THEN
            RAISE EXCEPTION 'Menu "%" sedang habis / tidak tersedia', v_product.name;
        END IF;

        IF v_product.stock < v_qty THEN
            RAISE EXCEPTION 'Stok menu "%" tersisa % porsi', v_product.name, v_product.stock;
        END IF;

        v_subtotal := v_product.price * v_qty;
        v_total_amount := v_total_amount + v_subtotal;
    END LOOP;

    v_order_number := 'RCM-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 6));

    INSERT INTO public.orders (
        order_number,
        customer_name,
        customer_phone,
        order_type,
        table_id,
        notes,
        total_amount,
        order_status,
        payment_status,
        preferred_payment_method,
        payment_proof_url
    )
    VALUES (
        v_order_number,
        TRIM(p_customer_name),
        TRIM(p_customer_phone),
        p_order_type,
        v_table_id,
        NULLIF(TRIM(COALESCE(p_notes, '')), ''),
        v_total_amount,
        'pending',
        'unpaid',
        p_payment_method,
        NULLIF(TRIM(COALESCE(p_payment_proof_url, '')), '')
    )
    RETURNING id INTO v_order_id;

    -- Simpan order_items & kurangi stok produk
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_qty := (v_item->>'quantity')::INTEGER;
        v_item_notes := NULLIF(TRIM(COALESCE(v_item->>'notes', '')), '');

        SELECT p.id, p.name, p.price, p.stock
        INTO v_product
        FROM public.products p
        WHERE p.id = (v_item->>'product_id')::UUID;

        v_subtotal := v_product.price * v_qty;

        INSERT INTO public.order_items (
            order_id,
            product_id,
            product_name,
            price,
            quantity,
            subtotal,
            notes
        )
        VALUES (
            v_order_id,
            v_product.id,
            v_product.name,
            v_product.price,
            v_qty,
            v_subtotal,
            v_item_notes
        );

        UPDATE public.products
        SET
            stock = stock - v_qty,
            is_available = CASE WHEN (stock - v_qty) <= 0 THEN false ELSE is_available END
        WHERE id = v_product.id;
    END LOOP;

    RETURN jsonb_build_object(
        'id', v_order_id,
        'order_number', v_order_number,
        'order_type', p_order_type,
        'table_number', v_table_number,
        'total_amount', v_total_amount,
        'order_status', 'pending',
        'payment_status', 'unpaid',
        'preferred_payment_method', p_payment_method,
        'created_at', NOW()
    );
END;
$$;

-- 4. Perbarui RPC create_admin_pos_order untuk validasi & potong stok secara atomik
CREATE OR REPLACE FUNCTION public.create_admin_pos_order(
    p_customer_name TEXT DEFAULT 'Pelanggan Walk-in',
    p_customer_phone TEXT DEFAULT '-',
    p_order_type TEXT DEFAULT 'takeaway',
    p_table_id UUID DEFAULT NULL,
    p_notes TEXT DEFAULT NULL,
    p_items JSONB DEFAULT '[]'::JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_table_number TEXT := NULL;
    v_order_id UUID;
    v_order_number TEXT;
    v_total_amount NUMERIC(12, 2) := 0;
    v_item JSONB;
    v_product RECORD;
    v_qty INTEGER;
    v_item_notes TEXT;
    v_subtotal NUMERIC(12, 2);
    v_clean_name TEXT;
    v_clean_phone TEXT;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Akses ditolak: hanya admin/kasir yang dapat membuat pesanan POS';
    END IF;

    IF p_order_type NOT IN ('dine_in', 'takeaway') THEN
        RAISE EXCEPTION 'Jenis pesanan tidak valid';
    END IF;

    IF jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Pilih minimal 1 menu untuk membuat pesanan';
    END IF;

    IF p_order_type = 'dine_in' THEN
        IF p_table_id IS NULL THEN
            RAISE EXCEPTION 'Pilih nomor meja untuk pesanan Dine-in';
        END IF;

        SELECT t.table_number
        INTO v_table_number
        FROM public.tables t
        WHERE t.id = p_table_id
          AND t.status <> 'inactive'
        LIMIT 1;

        IF v_table_number IS NULL THEN
            RAISE EXCEPTION 'Meja tidak ditemukan atau sedang nonaktif';
        END IF;
    END IF;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_qty := (v_item->>'quantity')::INTEGER;
        IF v_qty IS NULL OR v_qty <= 0 THEN
            RAISE EXCEPTION 'Jumlah item harus lebih dari 0';
        END IF;

        SELECT p.id, p.name, p.price, p.is_available, p.stock
        INTO v_product
        FROM public.products p
        WHERE p.id = (v_item->>'product_id')::UUID
        FOR UPDATE;

        IF v_product.id IS NULL THEN
            RAISE EXCEPTION 'Produk tidak ditemukan';
        END IF;

        IF NOT v_product.is_available OR v_product.stock <= 0 THEN
            RAISE EXCEPTION 'Menu "%" sedang habis / tidak tersedia', v_product.name;
        END IF;

        IF v_product.stock < v_qty THEN
            RAISE EXCEPTION 'Stok menu "%" tersisa % porsi', v_product.name, v_product.stock;
        END IF;

        v_subtotal := v_product.price * v_qty;
        v_total_amount := v_total_amount + v_subtotal;
    END LOOP;

    v_clean_name := COALESCE(NULLIF(TRIM(p_customer_name), ''), 'Pelanggan Walk-in');
    v_clean_phone := COALESCE(NULLIF(TRIM(p_customer_phone), ''), '-');
    v_order_number := 'RCM-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 6));

    INSERT INTO public.orders (
        order_number,
        customer_name,
        customer_phone,
        order_type,
        table_id,
        notes,
        total_amount,
        order_status,
        payment_status,
        preferred_payment_method
    )
    VALUES (
        v_order_number,
        v_clean_name,
        v_clean_phone,
        p_order_type,
        CASE WHEN p_order_type = 'dine_in' THEN p_table_id ELSE NULL END,
        NULLIF(TRIM(COALESCE(p_notes, '')), ''),
        v_total_amount,
        'confirmed',
        'unpaid',
        'tunai'
    )
    RETURNING id INTO v_order_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_qty := (v_item->>'quantity')::INTEGER;
        v_item_notes := NULLIF(TRIM(COALESCE(v_item->>'notes', '')), '');

        SELECT p.id, p.name, p.price
        INTO v_product
        FROM public.products p
        WHERE p.id = (v_item->>'product_id')::UUID;

        v_subtotal := v_product.price * v_qty;

        INSERT INTO public.order_items (
            order_id,
            product_id,
            product_name,
            price,
            quantity,
            subtotal,
            notes
        )
        VALUES (
            v_order_id,
            v_product.id,
            v_product.name,
            v_product.price,
            v_qty,
            v_subtotal,
            v_item_notes
        );

        UPDATE public.products
        SET
            stock = stock - v_qty,
            is_available = CASE WHEN (stock - v_qty) <= 0 THEN false ELSE is_available END
        WHERE id = v_product.id;
    END LOOP;

    RETURN jsonb_build_object(
        'id', v_order_id,
        'order_number', v_order_number,
        'total_amount', v_total_amount
    );
END;
$$;
