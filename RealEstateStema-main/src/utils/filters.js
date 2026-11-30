// Buyer search filters.

export const EMPTY_FILTERS = {
  minPrice: '',
  maxPrice: '',
  location: '',
  propertyType: 'all',
  listingType: 'all',
};

export function applyFilters(properties, filters) {
  const min = Number(filters.minPrice);
  const max = Number(filters.maxPrice);
  const place = filters.location.trim().toLowerCase();

  return properties.filter((property) => {
    const price = Number(property.price);
    // empty price fields are ignored
    if (filters.minPrice !== '' && !isNaN(min) && price < min) return false;
    if (filters.maxPrice !== '' && !isNaN(max) && price > max) return false;
    if (place !== '' && !property.location.toLowerCase().includes(place)) return false;
    if (filters.propertyType !== 'all' && property.property_type !== filters.propertyType) return false;
    if (filters.listingType !== 'all' && property.listing_type !== filters.listingType) return false;
    return true;
  });
}

// Number of filters in use
export function countActiveFilters(filters) {
  let count = 0;
  if (filters.minPrice !== '' || filters.maxPrice !== '') count += 1;
  if (filters.location.trim() !== '') count += 1;
  if (filters.propertyType !== 'all') count += 1;
  if (filters.listingType !== 'all') count += 1;
  return count;
}
