// Database calls for enquiries, offers, rental applications and viewings.
import { supabase } from '../lib/supabase';
import { LIST_COLUMNS, sortImages } from './propertyService';

const PROPERTY = 'property:properties(id, title)';
const BUYER = 'buyer:profiles(full_name)';
// enquiries has 2 links to profiles (buyer_id and replied_by), so we name the right one
const ENQUIRY_BUYER = 'buyer:profiles!enquiries_buyer_id_fkey(full_name)';

async function getRows(query) {
  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

async function insertRow(table, row) {
  const { error } = await supabase.from(table).insert(row);
  if (error && error.code === '23505') throw new Error('You already have a pending request on this property.');
  if (error) throw new Error('Not allowed: this listing may no longer be available.');
}

async function callFunction(name, params) {
  const { error } = await supabase.rpc(name, params);
  if (error) throw error;
}

// ----- Buyer -----

export function sendEnquiry(buyerId, propertyId, message) {
  return insertRow('enquiries', { buyer_id: buyerId, property_id: propertyId, message: message });
}

export function makeOffer(buyerId, propertyId, amount) {
  return insertRow('offers', { buyer_id: buyerId, property_id: propertyId, amount: amount });
}

export function applyToRent(buyerId, propertyId, moveInDate, notes) {
  return insertRow('rental_applications', {
    buyer_id: buyerId,
    property_id: propertyId,
    move_in_date: moveInDate,
    notes: notes,
  });
}

export function requestViewing(buyerId, propertyId, date) {
  return insertRow('viewings', { buyer_id: buyerId, property_id: propertyId, requested_at: date.toISOString() });
}

export async function getMyActivity(buyerId) {
  const offers = await getRows(supabase.from('offers').select(`*, ${PROPERTY}`).eq('buyer_id', buyerId));
  const applications = await getRows(supabase.from('rental_applications').select(`*, ${PROPERTY}`).eq('buyer_id', buyerId));
  const enquiries = await getRows(supabase.from('enquiries').select(`*, ${PROPERTY}`).eq('buyer_id', buyerId));
  const viewings = await getRows(supabase.from('viewings').select(`*, ${PROPERTY}`).eq('buyer_id', buyerId));
  return { offers, applications, enquiries, viewings };
}

export function withdrawOffer(id) {
  return callFunction('withdraw_offer', { p_offer_id: id });
}

export function withdrawApplication(id) {
  return callFunction('withdraw_application', { p_application_id: id });
}

export function cancelViewing(id) {
  return callFunction('answer_viewing', { p_viewing_id: id, p_new_status: 'cancelled' });
}

// ----- Seller and agent -----

export async function getRequestsForProperty(propertyId) {
  const offers = await getRows(supabase.from('offers').select(`*, ${BUYER}`).eq('property_id', propertyId));
  const applications = await getRows(supabase.from('rental_applications').select(`*, ${BUYER}`).eq('property_id', propertyId));
  const enquiries = await getRows(supabase.from('enquiries').select(`*, ${ENQUIRY_BUYER}`).eq('property_id', propertyId));
  const viewings = await getRows(supabase.from('viewings').select(`*, ${BUYER}`).eq('property_id', propertyId));
  return { offers, applications, enquiries, viewings };
}

export function acceptOffer(id) {
  return callFunction('accept_offer', { p_offer_id: id });
}

export function rejectOffer(id) {
  return callFunction('reject_offer', { p_offer_id: id });
}

export function acceptApplication(id) {
  return callFunction('accept_application', { p_application_id: id });
}

export function rejectApplication(id) {
  return callFunction('reject_application', { p_application_id: id });
}

export function replyToEnquiry(id, reply) {
  return callFunction('reply_enquiry', { p_enquiry_id: id, p_reply: reply });
}

// newStatus: 'confirmed' or 'declined'
export function answerViewing(id, newStatus) {
  return callFunction('answer_viewing', { p_viewing_id: id, p_new_status: newStatus });
}

// ----- Agent only -----

// RLS only returns the rows of the agent's properties
export async function getAgentInbox() {
  const enquiries = await getRows(supabase.from('enquiries').select(`*, ${ENQUIRY_BUYER}, ${PROPERTY}`));
  const viewings = await getRows(supabase.from('viewings').select(`*, ${BUYER}, ${PROPERTY}`));
  return { enquiries, viewings };
}

export async function getAgentStatisticsData(agentId) {
  const properties = await getRows(
    supabase
      .from('properties')
      .select(`${LIST_COLUMNS}, seller:profiles!properties_seller_id_fkey(full_name)`)
      .eq('agent_id', agentId)
  );
  const offers = await getRows(supabase.from('offers').select('id, property_id, status'));
  const applications = await getRows(supabase.from('rental_applications').select('id, property_id, status'));
  return { properties: properties.map(sortImages), offers, applications };
}
