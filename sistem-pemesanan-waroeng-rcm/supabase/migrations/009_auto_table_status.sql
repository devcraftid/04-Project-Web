-- ============================================================================
-- Migration 009: Otomatis Ubah Status Meja Menjadi 'occupied' Saat Ada Pesanan Dine-in
-- Project: Waroeng RCM Kang Abuy (db_waroeng_rcm)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.occupy_table_on_dine_in_order()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.order_type = 'dine_in' AND NEW.table_id IS NOT NULL THEN
        UPDATE public.tables
        SET status = 'occupied'
        WHERE id = NEW.table_id
          AND status = 'available';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_occupy_table ON public.orders;
CREATE TRIGGER trg_orders_occupy_table
AFTER INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.occupy_table_on_dine_in_order();
