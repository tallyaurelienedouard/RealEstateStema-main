// Display helpers.

// 625000 -> "625,000"
function withThousands(value) {
  return Math.round(Number(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Sale: "£625,000" — Rent: "£1,650 / month"
export function formatPrice(price, listingType) {
  const amount = `£${withThousands(price)}`;
  return listingType === 'rent' ? `${amount} / month` : amount;
}

// 625000 and rate 1.17 -> "≈ €731,250"
export function formatEuro(price, rate) {
  return '≈ €' + withThousands(price * rate);
}

export const STATUS_LABELS = {
  draft: 'Draft',
  active: 'Active',
  under_offer: 'Under offer',
  sold: 'Sold',
  rented: 'Rented',
};

export const PROPERTY_TYPE_LABELS = {
  house: 'House',
  flat: 'Flat',
  studio: 'Studio',
  other: 'Other',
};

export const ROLE_LABELS = {
  buyer: 'Buyer',
  seller: 'Seller',
  agent: 'Agent',
};

// Status of offers, applications, enquiries and viewings
export const REQUEST_STATUS_LABELS = {
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  open: 'Waiting for a reply',
  answered: 'Answered',
  requested: 'Requested',
  confirmed: 'Confirmed',
  declined: 'Declined',
  cancelled: 'Cancelled',
};

// "2026-12-03T14:30:00Z" -> "2026-12-03 14:30"
export function formatDateTime(text) {
  const date = new Date(text);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day + ' ' + hours + ':' + minutes;
}
