import { supabase } from '../lib/supabase';

// ======================== KATEGORI ========================

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getCategoriesWithCount() {
  const { data, error } = await supabase
    .from('categories')
    .select('*, products(count)')
    .order('name', { ascending: true });
  if (error) throw error;
  return (data || []).map((cat) => ({
    ...cat,
    product_count: cat.products?.[0]?.count ?? 0,
  }));
}

export async function createCategory({ name, description }) {
  const { data, error } = await supabase
    .from('categories')
    .insert([{ name: name.trim(), description: description?.trim() || null }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateCategory(id, { name, description }) {
  const { data, error } = await supabase
    .from('categories')
    .update({ name: name.trim(), description: description?.trim() || null })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(id) {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

// ======================== PRODUK / MENU ========================

export async function getPublicProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(id, name)')
    .order('is_available', { ascending: false })
    .order('is_recommended', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getProductById(id) {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(id, name)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getAllProductsAdmin() {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(id, name)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function uploadProductImage(file) {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `menu/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('products')
    .upload(filePath, file, { upsert: false });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('products').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function deleteProductImageByUrl(imageUrl) {
  if (!imageUrl || !imageUrl.includes('/storage/v1/object/public/products/')) return;
  const path = imageUrl.split('/storage/v1/object/public/products/')[1];
  if (!path) return;
  await supabase.storage.from('products').remove([path]);
}

export async function createProduct(payload) {
  const { data, error } = await supabase
    .from('products')
    .insert([payload])
    .select('*, categories(id, name)')
    .single();
  if (error) throw error;
  return data;
}

export async function updateProduct(id, payload) {
  const { data, error } = await supabase
    .from('products')
    .update(payload)
    .eq('id', id)
    .select('*, categories(id, name)')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProduct(id, imageUrl) {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
  if (imageUrl) {
    await deleteProductImageByUrl(imageUrl);
  }
}
