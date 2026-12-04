-- ============================================================================
-- Migration 005: Aktifkan Supabase Realtime untuk Tabel Utama
-- Project: Waroeng RCM Kang Abuy (db_waroeng_rcm)
-- ============================================================================

DO $$
DECLARE
    t TEXT;
    target_tables TEXT[] := ARRAY['categories', 'products', 'tables', 'orders', 'payments', 'audit_logs'];
BEGIN
    FOREACH t IN ARRAY target_tables
    LOOP
        BEGIN
            EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
        EXCEPTION
            WHEN duplicate_object THEN
                -- Tabel sudah terdaftar di supabase_realtime, abaikan
                NULL;
        END;
    END LOOP;
END $$;
