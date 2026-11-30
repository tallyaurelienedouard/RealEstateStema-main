// Database calls for properties.
import { supabase } from '../lib/supabase';

export const LIST_COLUMNS =
  'id, title, price, listing_type, property_type, location, status, property_images(image_url, position)';

// Puts the images in display order.
export function sortImages(property) {
  const images = [...(property.property_images ?? [])].sort((a, b) => a.position - b.position);
  return { ...property, property_images: images };
}

async function runListQuery(query) {
  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;
  return data.map(sortImages);
}

// Buyer: published listings only
export function getPublishedProperties() {
  return runListQuery(
    supabase.from('properties').select(LIST_COLUMNS).in('status', ['active', 'under_offer'])
  );
}

// Seller: all his listings
export function getPropertiesBySeller(sellerId) {
  return runListQuery(supabase.from('properties').select(LIST_COLUMNS).eq('seller_id', sellerId));
}

// Agent: all his assigned listings
export function getPropertiesByAgent(agentId) {
  return runListQuery(supabase.from('properties').select(LIST_COLUMNS).eq('agent_id', agentId));
}

// One property with its images, seller and agent names
export async function getPropertyById(id) {
  const { data, error } = await supabase
    .from('properties')
    .select(
      `*,
       property_images(image_url, position),
       seller:profiles!properties_seller_id_fkey(full_name),
       agent:profiles!properties_agent_id_fkey(full_name, email)`
    )
    .eq('id', id)
    .single();
  if (error) throw error;
  return sortImages(data);
}

// Agents a seller can choose
export async function getAgents() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('role', 'agent')
    .order('full_name');
  if (error) throw error;
  return data;
}

// Seller creates a property (always a draft).
export async function createProperty(sellerId, values) {
  const { data, error } = await supabase
    .from('properties')
    .insert({ ...values, seller_id: sellerId })
    .select('id')
    .single();
  if (error) throw error;

  // Two mock photos (allowed by the brief)
  const images = [1, 2].map((n) => ({
    property_id: data.id,
    image_url: `https://picsum.photos/seed/cityestate-${data.id}-${n}/800/600`,
    position: n - 1,
  }));
  const { error: imageError } = await supabase.from('property_images').insert(images);
  if (imageError) throw imageError;

  return data;
}

// Seller or agent edits a property (R4 checked by the database).
export async function updateProperty(id, values) {
  const { data, error } = await supabase.from('properties').update(values).eq('id', id).select('id');
  if (error) throw error;
  // If RLS refuses, Supabase returns no error but no row
  if (data.length === 0) throw new Error('You are not allowed to modify this property.');
}

// Seller deletes a property
export async function deleteProperty(id) {
  const { data, error } = await supabase.from('properties').delete().eq('id', id).select('id');
  if (error) throw error;
  // RLS: only a draft or active listing
  if (data.length === 0) throw new Error('Only the seller can delete a listing, and only while it is draft or active.');
}

// Status change through the SQL function change_status()
export async function changeStatus(id, newStatus) {
  const { error } = await supabase.rpc('change_status', { p_property_id: id, p_new_status: newStatus });
  if (error) throw error;
}

// Status history, oldest first
export async function getStatusHistory(propertyId) {
  const { data, error } = await supabase
    .from('status_history')
    .select('id, old_status, new_status, changed_at, author:profiles(full_name)')
    .eq('property_id', propertyId)
    .order('id', { ascending: true });
  if (error) throw error;
  return data;
}
