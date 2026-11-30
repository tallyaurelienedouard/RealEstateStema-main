// Bonus "Reading from API": live pound -> euro rate from the free Frankfurter API.
const API_URL = 'https://api.frankfurter.dev/v1/latest?base=GBP&symbols=EUR';

// Returns the rate (e.g. 1.17), or null if the API cannot be reached
export async function getEuroRate() {
  try {
    const response = await fetch(API_URL);
    const json = await response.json();
    return json.rates.EUR;
  } catch {
    return null;
  }
}
