-- ============================================================================
-- Migration 007: Dukungan Pilihan Pembayaran Tunai / QRIS & Bukti Transfer
-- Project: Waroeng RCM Kang Abuy (db_waroeng_rcm)
-- ============================================================================

-- 1. Tambah kolom metode pembayaran pilihan & URL bukti transfer di tabel orders
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS preferred_payment_method TEXT NOT NULL DEFAULT 'tunai'
    CHECK (preferred_payment_method IN ('tunai', 'qris')),
ADD COLUMN IF NOT EXISTS payment_proof_url TEXT;

-- 2. Buat Storage Bucket untuk Bukti Transfer QRIS
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-proofs', 'payment-proofs', true)
ON CONFLICT (id) DO NOTHING;

-- Publik (pelanggan checkout) & admin boleh mengunggah bukti transfer
CREATE POLICY "Anyone can upload payment proofs"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'payment-proofs');

-- Publik & admin dapat membaca gambar bukti transfer
CREATE POLICY "Anyone can view payment proofs"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'payment-proofs');

-- Hanya admin yang boleh menghapus bukti transfer
CREATE POLICY "Admin can delete payment proofs"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'payment-proofs' AND public.is_admin());

-- 3. Perbarui RPC create_customer_order untuk mendukung Tunai & QRIS + Bukti Transfer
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

    -- Validasi meja jika dine_in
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

    -- Hitung total dari harga asli di database
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_qty := (v_item->>'quantity')::INTEGER;
        IF v_qty IS NULL OR v_qty <= 0 THEN
            RAISE EXCEPTION 'Jumlah item harus lebih dari 0';
        END IF;

        SELECT p.id, p.name, p.price, p.is_available
        INTO v_product
        FROM public.products p
        WHERE p.id = (v_item->>'product_id')::UUID;

        IF v_product.id IS NULL THEN
            RAISE EXCEPTION 'Produk tidak ditemukan';
        END IF;

        IF NOT v_product.is_available THEN
            RAISE EXCEPTION 'Menu "%" sedang tidak tersedia', v_product.name;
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

-- 4. Perbarui get_order_status agar mengembalikan metode pembayaran pilihan & bukti transfer
CREATE OR REPLACE FUNCTION public.get_order_status(p_order_number TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_order RECORD;
    v_items JSONB;
BEGIN
    SELECT
        o.id,
        o.order_number,
        o.customer_name,
        o.order_type,
        t.table_number,
        o.notes,
        o.total_amount,
        o.order_status,
        o.payment_status,
        o.preferred_payment_method,
        o.payment_proof_url,
        o.created_at
    INTO v_order
    FROM public.orders o
    LEFT JOIN public.tables t ON t.id = o.table_id
    WHERE o.order_number = TRIM(p_order_number)
    LIMIT 1;

    IF v_order.id IS NULL THEN
        RETURN NULL;
    END IF;

    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'product_name', oi.product_name,
                'price', oi.price,
                'quantity', oi.quantity,
                'subtotal', oi.subtotal,
                'notes', oi.notes
            )
        ),
        '[]'::JSONB
    )
    INTO v_items
    FROM public.order_items oi
    WHERE oi.order_id = v_order.id;

    RETURN jsonb_build_object(
        'id', v_order.id,
        'order_number', v_order.order_number,
        'customer_name', v_order.customer_name,
        'order_type', v_order.order_type,
        'table_number', v_order.table_number,
        'notes', v_order.notes,
        'total_amount', v_order.total_amount,
        'order_status', v_order.order_status,
        'payment_status', v_order.payment_status,
        'preferred_payment_method', v_order.preferred_payment_method,
        'payment_proof_url', v_order.payment_proof_url,
        'created_at', v_order.created_at,
        'items', v_items
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_customer_order(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_order_status(TEXT) TO anon, authenticated;
