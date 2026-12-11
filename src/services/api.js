const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/+$/, '');
const inFlightRequests = new Map();

function postJson(path, payload) {
  const body = JSON.stringify(payload);
  const requestKey = `${path}:${body}`;
  const existingRequest = inFlightRequests.get(requestKey);
  if (existingRequest) return existingRequest;

  const request = sendJson(path, body).finally(() => {
    if (inFlightRequests.get(requestKey) === request) {
      inFlightRequests.delete(requestKey);
    }
  });
  inFlightRequests.set(requestKey, request);
  return request;
}

async function sendJson(path, body) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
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
