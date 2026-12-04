-- ============================================================================
-- Migration 001: Initial Schema, Constraints, Indexes, Triggers & RPCs
-- Project: Waroeng RCM Kang Abuy (db_waroeng_rcm)
-- ============================================================================

-- Extension untuk UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABEL: profiles (relasi ke auth.users)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. TABEL: categories
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. TABEL: products
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL ON UPDATE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    image_url TEXT,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    is_recommended BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_available ON public.products(is_available);

-- Trigger otomatis update kolom updated_at pada products
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 4. TABEL: tables (Meja & QR Code)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.tables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_number TEXT NOT NULL UNIQUE,
    qr_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tables_qr_token ON public.tables(qr_token);

-- ============================================================================
-- 5. TABEL: orders
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    order_type TEXT NOT NULL CHECK (order_type IN ('dine_in', 'takeaway')),
    table_id UUID REFERENCES public.tables(id) ON DELETE SET NULL ON UPDATE CASCADE,
    notes TEXT,
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    order_status TEXT NOT NULL DEFAULT 'pending' CHECK (
        order_status IN ('pending', 'confirmed', 'processing', 'ready', 'completed', 'cancelled')
    ),
    payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (
        payment_status IN ('unpaid', 'paid', 'refunded')
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_dine_in_table CHECK (
        (order_type = 'dine_in' AND table_id IS NOT NULL) OR
        (order_type = 'takeaway' AND table_id IS NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_order_status ON public.orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_table_id ON public.orders(table_id);

-- ============================================================================
-- 6. TABEL: order_items (Snapshot harga & nama produk saat transaksi)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE ON UPDATE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL ON UPDATE CASCADE,
    product_name TEXT NOT NULL,
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);

-- ============================================================================
-- 7. TABEL: payments
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    transaction_number TEXT NOT NULL UNIQUE,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('tunai', 'transfer', 'qris')),
    amount_paid NUMERIC(12, 2) NOT NULL CHECK (amount_paid >= 0),
    change_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (change_amount >= 0),
    payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid', 'failed')),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Mencegah satu pesanan dibayar lebih dari satu kali (status paid)
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_order_paid
ON public.payments(order_id)
WHERE payment_status = 'paid';

CREATE INDEX IF NOT EXISTS idx_payments_paid_at ON public.payments(paid_at DESC);

-- ============================================================================
-- FUNGSI HELPER & RPC KEAMANAN
-- ============================================================================

-- Cek apakah user yang login adalah admin di tabel profiles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'admin'
    );
$$;

-- Validasi meja berdasarkan qr_token (untuk pelanggan scan QR)
CREATE OR REPLACE FUNCTION public.validate_table_qr(p_qr_token TEXT)
RETURNS TABLE (
    id UUID,
    table_number TEXT,
    status TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN QUERY
    SELECT t.id, t.table_number, t.status
    FROM public.tables t
    WHERE t.qr_token = p_qr_token
      AND t.status <> 'inactive'
    LIMIT 1;
END;
$$;

-- RPC Pembuatan Pesanan Publik (menghitung ulang total di sisi server)
-- p_items format JSONB: [{"product_id": "uuid", "quantity": 2, "notes": "pedas"}]
CREATE OR REPLACE FUNCTION public.create_customer_order(
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_order_type TEXT,
    p_qr_token TEXT DEFAULT NULL,
    p_notes TEXT DEFAULT NULL,
    p_items JSONB DEFAULT '[]'::JSONB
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
    -- Validasi input dasar
    IF COALESCE(TRIM(p_customer_name), '') = '' THEN
        RAISE EXCEPTION 'Nama pelanggan wajib diisi';
    END IF;

    IF COALESCE(TRIM(p_customer_phone), '') = '' THEN
        RAISE EXCEPTION 'Nomor WhatsApp wajib diisi';
    END IF;

    IF p_order_type NOT IN ('dine_in', 'takeaway') THEN
        RAISE EXCEPTION 'Jenis pesanan tidak valid';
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

    -- Generate nomor pesanan unik: RCM-YYYYMMDD-XXXX
    v_order_number := 'RCM-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 6));

    -- Simpan header order
    INSERT INTO public.orders (
        order_number,
        customer_name,
        customer_phone,
        order_type,
        table_id,
        notes,
        total_amount,
        order_status,
        payment_status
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
        'unpaid'
    )
    RETURNING id INTO v_order_id;

    -- Simpan order_items dengan snapshot nama & harga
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
        'created_at', NOW()
    );
END;
$$;

-- RPC Cek Status Pesanan Publik berdasarkan order_number (tanpa membocorkan data order lain)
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
        'created_at', v_order.created_at,
        'items', v_items
    );
END;
$$;

-- RPC Proses Pembayaran oleh Admin/Kasir (atomik, mencegah pembayaran ganda)
CREATE OR REPLACE FUNCTION public.process_order_payment(
    p_order_id UUID,
    p_payment_method TEXT,
    p_amount_paid NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_order RECORD;
    v_change NUMERIC(12, 2);
    v_tx_number TEXT;
    v_payment_id UUID;
    v_paid_at TIMESTAMPTZ := NOW();
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Akses ditolak: hanya admin/kasir yang dapat memproses pembayaran';
    END IF;

    IF p_payment_method NOT IN ('tunai', 'transfer', 'qris') THEN
        RAISE EXCEPTION 'Metode pembayaran tidak valid';
    END IF;

    -- Kunci baris order agar tidak terjadi double payment secara bersamaan
    SELECT * INTO v_order
    FROM public.orders
    WHERE id = p_order_id
    FOR UPDATE;

    IF v_order.id IS NULL THEN
        RAISE EXCEPTION 'Pesanan tidak ditemukan';
    END IF;

    IF v_order.order_status = 'cancelled' THEN
        RAISE EXCEPTION 'Pesanan yang dibatalkan tidak dapat dibayar';
    END IF;

    IF v_order.payment_status = 'paid' THEN
        RAISE EXCEPTION 'Pesanan ini sudah lunas dibayar';
    END IF;

    IF p_amount_paid < v_order.total_amount THEN
        RAISE EXCEPTION 'Nominal pembayaran kurang dari total tagihan';
    END IF;

    v_change := p_amount_paid - v_order.total_amount;
    v_tx_number := 'TRX-' || TO_CHAR(v_paid_at, 'YYYYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 6));

    INSERT INTO public.payments (
        order_id,
        transaction_number,
        payment_method,
        amount_paid,
        change_amount,
        payment_status,
        paid_at
    )
    VALUES (
        v_order.id,
        v_tx_number,
        p_payment_method,
        p_amount_paid,
        v_change,
        'paid',
        v_paid_at
    )
    RETURNING id INTO v_payment_id;

    UPDATE public.orders
    SET payment_status = 'paid'
    WHERE id = v_order.id;

    RETURN jsonb_build_object(
        'payment_id', v_payment_id,
        'order_id', v_order.id,
        'transaction_number', v_tx_number,
        'payment_method', p_payment_method,
        'amount_paid', p_amount_paid,
        'change_amount', v_change,
        'total_amount', v_order.total_amount,
        'paid_at', v_paid_at
    );
END;
$$;
