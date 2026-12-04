import { supabase } from '../lib/supabase';

export async function validateTableByToken(qrToken) {
  if (!qrToken) return null;
  const { data, error } = await supabase.rpc('validate_table_qr', {
    p_qr_token: qrToken,
  });
  if (error) throw error;
  return Array.isArray(data) && data.length > 0 ? data[0] : null;
}

export async function getPublicTableStatus() {
  const { data, error } = await supabase.rpc('get_public_table_availability');
  if (error) throw error;
  return data || [];
}

export async function getTables() {
  const { data, error } = await supabase
    .from('tables')
    .select('*')
    .order('table_number', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createTable({ table_number, status = 'available' }) {
  const { data, error } = await supabase
    .from('tables')
    .insert([{ table_number: table_number.trim(), status }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTable(id, updates) {
  const { data, error } = await supabase
    .from('tables')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTable(id) {
  const { error } = await supabase.from('tables').delete().eq('id', id);
  if (error) throw error;
}
