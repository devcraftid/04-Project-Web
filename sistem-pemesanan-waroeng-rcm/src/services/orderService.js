import { supabase } from '../lib/supabase';

// ======================== PUBLIK ========================

export async function uploadPaymentProof(file) {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `qris-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `proofs/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('payment-proofs')
    .upload(filePath, file, { upsert: false });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('payment-proofs').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function createCustomerOrder({
  customerName,
  customerPhone,
  orderType,
  qrToken,
  notes,
  items,
  paymentMethod = 'tunai',
  paymentProofUrl = null,
}) {
  const { data, error } = await supabase.rpc('create_customer_order', {
    p_customer_name: customerName,
    p_customer_phone: customerPhone,
    p_order_type: orderType,
    p_qr_token: orderType === 'dine_in' ? qrToken : null,
    p_notes: notes || null,
    p_items: items.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      notes: item.notes || null,
    })),
    p_payment_method: paymentMethod,
    p_payment_proof_url: paymentMethod === 'qris' ? paymentProofUrl : null,
  });

  if (error) throw error;
  return data;
}

export async function getOrderStatusByNumber(orderNumber) {
  const { data, error } = await supabase.rpc('get_order_status', {
    p_order_number: orderNumber.trim(),
  });
  if (error) throw error;
  return data;
}

// ======================== ADMIN / KASIR ========================

export async function getAdminOrders({ statusFilter, paymentFilter } = {}) {
  let query = supabase
    .from('orders')
    .select(
      `
      *,
      tables(id, table_number),
      order_items(*),
      payments(*)
    `
    )
    .order('created_at', { ascending: false });

  if (statusFilter && statusFilter !== 'all') {
    query = query.eq('order_status', statusFilter);
  }
  if (paymentFilter && paymentFilter !== 'all') {
    query = query.eq('payment_status', paymentFilter);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function updateOrderStatus(orderId, orderStatus) {
  const { data, error } = await supabase
    .from('orders')
    .update({ order_status: orderStatus })
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function createAdminPosOrder({
  customerName,
  customerPhone,
  orderType,
  tableId,
  notes,
  items,
}) {
  const { data, error } = await supabase.rpc('create_admin_pos_order', {
    p_customer_name: customerName || 'Pelanggan Walk-in',
    p_customer_phone: customerPhone || '-',
    p_order_type: orderType,
    p_table_id: orderType === 'dine_in' ? tableId : null,
    p_notes: notes || null,
    p_items: items.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      notes: item.notes || null,
    })),
  });

  if (error) throw error;
  return data;
}

export async function processOrderPayment({ orderId, paymentMethod, amountPaid }) {
  const { data, error } = await supabase.rpc('process_order_payment', {
    p_order_id: orderId,
    p_payment_method: paymentMethod,
    p_amount_paid: Number(amountPaid),
  });
  if (error) throw error;
  return data;
}

export async function getPaidTransactions({ startDate, endDate } = {}) {
  let query = supabase
    .from('payments')
    .select(
      `
      *,
      orders (
        id,
        order_number,
        customer_name,
        customer_phone,
        order_type,
        total_amount,
        created_at,
        tables(table_number),
        order_items(product_name, quantity, price, subtotal)
      )
    `
    )
    .eq('payment_status', 'paid')
    .order('paid_at', { ascending: false });

  if (startDate) {
    query = query.gte('paid_at', `${startDate}T00:00:00`);
  }
  if (endDate) {
    query = query.lte('paid_at', `${endDate}T23:59:59`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}
