// Database calls for favourites.
import { supabase } from '../lib/supabase';
import { LIST_COLUMNS, sortImages } from './propertyService';

export async function getFavourites(buyerId) {
  const { data, error } = await supabase
    .from('favourites')
    .select(`created_at, property:properties(${LIST_COLUMNS})`)
    .eq('buyer_id', buyerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  // hide properties the buyer can no longer see
  return data.filter((row) => row.property !== null).map((row) => sortImages(row.property));
}

export async function isFavourite(buyerId, propertyId) {
  const { data, error } = await supabase
    .from('favourites')
    .select('property_id')
    .eq('buyer_id', buyerId)
    .eq('property_id', propertyId);
  if (error) throw error;
  return data.length > 0;
}

export async function addFavourite(buyerId, propertyId) {
  const { error } = await supabase.from('favourites').insert({ buyer_id: buyerId, property_id: propertyId });
  // 23505 = already saved (R7)
  if (error && error.code !== '23505') throw error;
}

export async function removeFavourite(buyerId, propertyId) {
  const { error } = await supabase
    .from('favourites')
    .delete()
    .eq('buyer_id', buyerId)
    .eq('property_id', propertyId);
  if (error) throw error;
}
