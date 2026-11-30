// Numbers of the agent's Statistics screen.

export function computeStatistics(properties, offers, applications) {
  let active = 0;
  let underOffer = 0;
  let closed = 0;
  let saleTotal = 0;
  let saleCount = 0;
  let rentTotal = 0;
  let rentCount = 0;
  const activePerSeller = {}; // e.g. { "Sam Taylor": 2 }
  const requestsPerProperty = []; // e.g. [{ id: 5, title: "...", count: 3 }]

  for (const p of properties) {
    if (p.status === 'active') {
      active = active + 1;
      const name = p.seller.full_name;
      if (activePerSeller[name] === undefined) {
        activePerSeller[name] = 0;
      }
      activePerSeller[name] = activePerSeller[name] + 1;
    }
    if (p.status === 'under_offer') underOffer = underOffer + 1;
    if (p.status === 'sold' || p.status === 'rented') closed = closed + 1;

    // sale and rent prices are not comparable: two averages
    if (p.listing_type === 'sale') {
      saleTotal = saleTotal + Number(p.price);
      saleCount = saleCount + 1;
    } else {
      rentTotal = rentTotal + Number(p.price);
      rentCount = rentCount + 1;
    }

    const list = p.listing_type === 'sale' ? offers : applications;
    let count = 0;
    for (const request of list) {
      if (request.property_id === p.id) count = count + 1;
    }
    requestsPerProperty.push({ id: p.id, title: p.title, count: count });
  }

  return {
    total: properties.length,
    active: active,
    underOffer: underOffer,
    closed: closed,
    averageSale: saleCount > 0 ? saleTotal / saleCount : 0,
    averageRent: rentCount > 0 ? rentTotal / rentCount : 0,
    activePerSeller: activePerSeller,
    requestsPerProperty: requestsPerProperty,
  };
}
