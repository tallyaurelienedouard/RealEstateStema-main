// Listing lifecycle (same rules as is_valid_transition() in SQL).

// R4: fields locked from under offer
export const LOCKED_STATUSES = ['under_offer', 'sold', 'rented'];

export function isLocked(status) {
  return LOCKED_STATUSES.includes(status);
}

// Next possible statuses (active -> under_offer happens when an offer is accepted)
export function getNextStatuses(status, listingType) {
  if (status === 'draft') return ['active'];
  if (status === 'active') return ['draft'];
  if (status === 'under_offer') return ['active', listingType === 'rent' ? 'rented' : 'sold'];
  return []; // sold and rented are final: "Sold -> Active" is impossible
}

export function actionLabel(fromStatus, toStatus) {
  if (toStatus === 'active') return fromStatus === 'draft' ? 'Publish (make it active)' : 'Back on the market';
  if (toStatus === 'draft') return 'Unpublish (back to draft)';
  if (toStatus === 'sold') return 'Mark as sold';
  if (toStatus === 'rented') return 'Mark as rented';
  return toStatus;
}
