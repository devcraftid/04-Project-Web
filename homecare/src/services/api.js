import { supabase } from '../lib/supabase';
import { DEFAULT_SERVICES } from '../utils/defaultServices';

export async function fetchBusinessSettings() {
  const { data, error } = await supabase
    .from('business_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function fetchActiveServices() {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) return DEFAULT_SERVICES;
  return data && data.length > 0 ? data : DEFAULT_SERVICES;
}

export async function fetchServiceBySlug(slug) {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (!error && data) return data;
  return DEFAULT_SERVICES.find((s) => s.slug === slug) || null;
}

export async function fetchGallery() {
  const { data, error } = await supabase
    .from('gallery')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchApprovedTestimonials() {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}
