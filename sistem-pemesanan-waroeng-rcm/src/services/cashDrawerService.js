import { supabase } from '../lib/supabase';

export async function getOpenShift() {
  const { data, error } = await supabase
    .from('cash_shifts')
    .select('*')
    .eq('status', 'open')
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getClosedShifts(limit = 30) {
  const { data, error } = await supabase
    .from('cash_shifts')
    .select('*')
    .eq('status', 'closed')
    .order('closed_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function openCashShift({ openedBy, openedByName, openingCash, notes }) {
  const { data, error } = await supabase
    .from('cash_shifts')
    .insert([
      {
        opened_by: openedBy,
        opened_by_name: openedByName || 'Admin',
        opening_cash: Number(openingCash || 0),
        notes: notes?.trim() || null,
        status: 'open',
      },
    ])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getShiftMovements(shiftId) {
  const { data, error } = await supabase
    .from('cash_movements')
    .select('*')
    .eq('shift_id', shiftId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addCashMovement({
  shiftId,
  movementType,
  amount,
  description,
  createdBy,
  createdByName,
}) {
  const { data, error } = await supabase
    .from('cash_movements')
    .insert([
      {
        shift_id: shiftId,
        movement_type: movementType,
        amount: Number(amount),
        description: description.trim(),
        created_by: createdBy,
        created_by_name: createdByName || 'Admin',
      },
    ])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getLiveShiftSales(openedAt) {
  const { data, error } = await supabase
    .from('payments')
    .select('payment_method, amount_paid, change_amount')
    .eq('payment_status', 'paid')
    .gte('paid_at', openedAt);

  if (error) throw error;

  const totals = { tunai: 0, qris: 0, transfer: 0 };
  (data || []).forEach((p) => {
    const net = Number(p.amount_paid || 0) - Number(p.change_amount || 0);
    if (p.payment_method === 'tunai') totals.tunai += net;
    if (p.payment_method === 'qris') totals.qris += net;
    if (p.payment_method === 'transfer') totals.transfer += net;
  });
  return totals;
}

export async function closeCashShift({ shiftId, actualCash, notes }) {
  const { data, error } = await supabase.rpc('close_cash_shift', {
    p_shift_id: shiftId,
    p_actual_cash: Number(actualCash),
    p_notes: notes?.trim() || null,
  });
  if (error) throw error;
  return data;
}
