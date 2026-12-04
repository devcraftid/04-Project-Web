-- ============================================================================
-- Migration 010: RPC Status Ketersediaan Meja untuk Halaman Publik (Tanpa Token)
-- Project: Waroeng RCM Kang Abuy (db_waroeng_rcm)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_public_table_availability()
RETURNS TABLE (
    table_number TEXT,
    status TEXT
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT t.table_number, t.status
    FROM public.tables t
    WHERE t.status <> 'inactive'
    ORDER BY t.table_number ASC;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_table_availability() TO anon, authenticated;
