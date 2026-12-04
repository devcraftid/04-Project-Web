import { supabase } from '../lib/supabase';

export async function getAuditLogs({ tableName = 'all', limit = 100 } = {}) {
  let query = supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (tableName && tableName !== 'all') {
    query = query.eq('table_name', tableName);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}
