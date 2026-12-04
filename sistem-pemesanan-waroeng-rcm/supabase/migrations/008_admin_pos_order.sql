-- ============================================================================
-- Migration 008: RPC Pembuatan Pesanan Offline / Walk-in oleh Kasir (POS)
-- Project: Waroeng RCM Kang Abuy (db_waroeng_rcm)
-- ============================================================================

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
    END LOOP;

    RETURN jsonb_build_object(
        'id', v_order_id,
        'order_number', v_order_number,
        'total_amount', v_total_amount
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_admin_pos_order(TEXT, TEXT, TEXT, UUID, TEXT, JSONB) TO authenticated;
