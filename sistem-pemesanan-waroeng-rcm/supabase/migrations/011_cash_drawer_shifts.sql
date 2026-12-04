-- ============================================================================
-- Migration 011: Fitur Laci Kas & Tutup Kasir (Cash Drawer Reconciliation)
-- Project: Waroeng RCM Kang Abuy (db_waroeng_rcm)
-- ============================================================================

-- 1. Tabel Shift Laci Kas
CREATE TABLE IF NOT EXISTS public.cash_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    opened_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    opened_by_name TEXT NOT NULL,
    opening_cash NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (opening_cash >= 0),
    cash_sales NUMERIC(12, 2) NOT NULL DEFAULT 0,
    qris_sales NUMERIC(12, 2) NOT NULL DEFAULT 0,
    transfer_sales NUMERIC(12, 2) NOT NULL DEFAULT 0,
    cash_in_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
    cash_out_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
    expected_cash NUMERIC(12, 2) NOT NULL DEFAULT 0,
    actual_cash NUMERIC(12, 2),
    difference NUMERIC(12, 2),
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    closed_at TIMESTAMPTZ
);

-- Hanya boleh ada 1 shift berstatus 'open' pada satu waktu
CREATE UNIQUE INDEX IF NOT EXISTS uq_cash_shifts_one_open
ON public.cash_shifts(status)
WHERE status = 'open';

CREATE INDEX IF NOT EXISTS idx_cash_shifts_opened_at ON public.cash_shifts(opened_at DESC);

-- 2. Tabel Kas Masuk (+) & Kas Keluar (-) selama shift berjalan
CREATE TABLE IF NOT EXISTS public.cash_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shift_id UUID NOT NULL REFERENCES public.cash_shifts(id) ON DELETE CASCADE,
    movement_type TEXT NOT NULL CHECK (movement_type IN ('in', 'out')),
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    description TEXT NOT NULL,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_by_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cash_movements_shift_id ON public.cash_movements(shift_id);

-- 3. RLS & Grants (Khusus Admin)
ALTER TABLE public.cash_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_movements ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.cash_shifts TO authenticated;
GRANT SELECT, INSERT ON public.cash_movements TO authenticated;

CREATE POLICY "Admin can manage cash shifts"
ON public.cash_shifts FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Admin can manage cash movements"
ON public.cash_movements FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 4. Trigger Audit Log Otomatis
DROP TRIGGER IF EXISTS trg_audit_cash_shifts ON public.cash_shifts;
CREATE TRIGGER trg_audit_cash_shifts
AFTER INSERT OR UPDATE OR DELETE ON public.cash_shifts
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

DROP TRIGGER IF EXISTS trg_audit_cash_movements ON public.cash_movements;
CREATE TRIGGER trg_audit_cash_movements
AFTER INSERT OR UPDATE OR DELETE ON public.cash_movements
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- 5. RPC Tutup Kasir (Menghitung Omzet & Selisih +/- secara akurat di server)
CREATE OR REPLACE FUNCTION public.close_cash_shift(
    p_shift_id UUID,
    p_actual_cash NUMERIC,
    p_notes TEXT DEFAULT NULL
)
RETURNS public.cash_shifts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_shift public.cash_shifts;
    v_cash_sales NUMERIC(12, 2) := 0;
    v_qris_sales NUMERIC(12, 2) := 0;
    v_transfer_sales NUMERIC(12, 2) := 0;
    v_cash_in NUMERIC(12, 2) := 0;
    v_cash_out NUMERIC(12, 2) := 0;
    v_expected NUMERIC(12, 2) := 0;
    v_diff NUMERIC(12, 2) := 0;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Akses ditolak: hanya admin/kasir yang dapat menutup kasir';
    END IF;

    IF p_actual_cash IS NULL OR p_actual_cash < 0 THEN
        RAISE EXCEPTION 'Nominal uang fisik aktual tidak valid';
    END IF;

    SELECT * INTO v_shift
    FROM public.cash_shifts
    WHERE id = p_shift_id
    FOR UPDATE;

    IF v_shift.id IS NULL THEN
        RAISE EXCEPTION 'Data shift kasir tidak ditemukan';
    END IF;

    IF v_shift.status = 'closed' THEN
        RAISE EXCEPTION 'Shift kasir ini sudah ditutup sebelumnya';
    END IF;

    -- Hitung penjualan bersih (amount_paid - change_amount) sejak shift dibuka
    SELECT
        COALESCE(SUM(CASE WHEN p.payment_method = 'tunai' THEN (p.amount_paid - p.change_amount) ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN p.payment_method = 'qris' THEN (p.amount_paid - p.change_amount) ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN p.payment_method = 'transfer' THEN (p.amount_paid - p.change_amount) ELSE 0 END), 0)
    INTO v_cash_sales, v_qris_sales, v_transfer_sales
    FROM public.payments p
    WHERE p.payment_status = 'paid'
      AND p.paid_at >= v_shift.opened_at;

    -- Hitung kas masuk & kas keluar selama shift ini
    SELECT
        COALESCE(SUM(CASE WHEN m.movement_type = 'in' THEN m.amount ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN m.movement_type = 'out' THEN m.amount ELSE 0 END), 0)
    INTO v_cash_in, v_cash_out
    FROM public.cash_movements m
    WHERE m.shift_id = v_shift.id;

    v_expected := v_shift.opening_cash + v_cash_sales + v_cash_in - v_cash_out;
    v_diff := p_actual_cash - v_expected;

    UPDATE public.cash_shifts
    SET
        cash_sales = v_cash_sales,
        qris_sales = v_qris_sales,
        transfer_sales = v_transfer_sales,
        cash_in_total = v_cash_in,
        cash_out_total = v_cash_out,
        expected_cash = v_expected,
        actual_cash = p_actual_cash,
        difference = v_diff,
        notes = COALESCE(NULLIF(TRIM(COALESCE(p_notes, '')), ''), v_shift.notes),
        status = 'closed',
        closed_at = NOW()
    WHERE id = v_shift.id
    RETURNING * INTO v_shift;

    RETURN v_shift;
END;
$$;

GRANT EXECUTE ON FUNCTION public.close_cash_shift(UUID, NUMERIC, TEXT) TO authenticated;

-- 6. Aktifkan Realtime
DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.cash_shifts;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.cash_movements;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
