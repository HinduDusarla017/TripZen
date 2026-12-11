const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

async function postJson(path, payload) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      `Could not connect to TripZen API at ${API_BASE_URL}. Check that the backend is running and try again.`
    );
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(`TripZen API returned an invalid response (${response.status}).`);
  }

  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new Error(`TripZen API returned an invalid response (${response.status}).`);
  }

  if (!response.ok || result.status === 'error') {
    const validationErrors = Array.isArray(result.errors)
      ? result.errors.map((item) => `${item.field}: ${item.message}`).join('; ')
      : '';
    throw new Error(
      validationErrors ||
        result.message ||
        result.detail ||
        `TripZen API request failed (${response.status}).`
    );
  }

  if (result.status !== 'success' || !result.data || typeof result.data !== 'object') {
    throw new Error('TripZen API returned an unexpected response. Please retry.');
  }

  return result.data;
}

export function discoverDestinations(preferences) {
  return postJson('/api/destinations', preferences);
}

export function generateItinerary(preferences) {
  return postJson('/api/itinerary', preferences);
}
