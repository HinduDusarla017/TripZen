# TripZen FastAPI Integration

The API is a thin synchronous HTTP layer over `ai.orchestrator.plan_trip`. It
does not duplicate Gemini logic or change the M2 or M3 modules. All monetary
request amounts are INR and `budget` is the **total group budget**, not a
per-person amount.

## Endpoints

### `GET /api/health`

Returns process health without calling Gemini or M3:

```json
{"status": "ok", "service": "TripZen API"}
```

### `POST /api/destinations`

Required JSON fields:

```json
{
  "starting_location": "Hyderabad",
  "budget": 30000,
  "start_date": "2027-01-10",
  "end_date": "2027-01-12",
  "interests": ["Mountains & Valleys", "Coffee & Nature"],
  "traveller_category": "Families",
  "number_of_travellers": 4,
  "preferred_destination": "Coorg",
  "custom_requirements": "A relaxed pace with short walks and vegetarian meals."
}
```

`days` is optional; when provided, it must equal the inclusive date duration.
`start_date` must be today or later, and `end_date` must be on or after it.
`traveller_category` accepts `Solo`, `Students`, `Families`, `Senior
Travellers`, and M3's `group`, `business`, and `budget` categories. Values are
normalized to M3's lowercase singular labels. The API omits `destination` from
the orchestrator input, selecting its `destination_discovery` mode.

An optional `travel_preferences` object may carry validated Travel DNA hints:

```json
{
  "destination_interests": ["Beaches", "Hidden Gems"],
  "travel_personality": ["Food Explorer"],
  "travel_companions": ["Friends"],
  "budget_style": "Balanced",
  "travel_pace": "Slow and Peaceful"
}
```

The same optional object is accepted by `/api/itinerary`. Its values are
restricted to the questionnaire options. Explicit trip interests, traveller
category, dates, group size, and budget take priority over conflicting profile
hints. Requests without this object remain compatible with existing clients.
`preferred_destination` and `custom_requirements` are also optional; custom
requirements are limited to 1,000 characters. These preferences are considered
for both discovery and itineraries across traveller categories, while explicit
trip details, safety rules, and the selected itinerary destination remain
authoritative.

Successful responses retain the orchestrator envelope:

```json
{"status": "success", "mode": "destination_discovery", "source": "gemini", "data": {}}
```

AI-generated destination locations and distances are marked unverified with
`location_status: "unverified"` and, when a distance is present,
`distance_status: "ai_estimate_unverified"`.

### `POST /api/itinerary`

Uses the common fields above, plus:

```json
{
  "destination": "Coorg",
  "distance_km": 570,
  "activities_per_person_per_day": 250,
  "dietary_preference": "vegetarian",
  "include_weather": false,
  "preferred_destination": "Coorg",
  "custom_requirements": "Quiet mornings, short walks, and vegetarian meals."
}
```

`destination` and `number_of_travellers` are required. `distance_km` and
`activities_per_person_per_day` are optional caller-supplied inputs to M3. If
either M3 input is missing, the existing orchestrator may return its AI-only
fallback and integration warning. In particular, a missing distance is
reported as `distance_status: "unavailable"` with a `distance_limitation`; the
API does not invent a verified route distance. When supplied, distance is
marked `user_provided_unverified`. `dietary_preference` defaults to `"any"` and
`include_weather` defaults to `true`.

Example success envelope:

```json
{"status": "success", "mode": "itinerary", "source": "gemini+m3", "data": {}}
```

The orchestrator owns the result and final budget. M3 `travel_insights`,
`budget_estimate`, `budget_optimization`, weather status, and
`integration_warning` are passed through as-is; AI itinerary costs are not
added to M3 expenses. M3 cost data is estimated, and weather may be live,
partial, unavailable, or not requested. No API response represents bookings,
verified route availability, fares, or verified AI-generated locations.

## Generation rate limit

`POST /api/destinations` and `POST /api/itinerary` are limited to 10 requests
per client IP in a rolling 60-second window. Requests over the limit receive
HTTP `429` with a `Retry-After` header. The limit is held in process memory;
deployments with multiple workers or replicas should also enforce a shared
limit at the gateway or load balancer. Request bodies are limited to 32 KiB;
the API also bounds text fields and preference-list sizes.

## Authentication

`POST /api/destinations` and `POST /api/itinerary` require
`Authorization: Bearer <Firebase ID token>`. The backend verifies the token
with Firebase Admin, checks revocation, and requires the verified-email claim.
Swagger/OpenAPI exposes an HTTP Bearer authorization control. `/api/health`
remains public and does not require Firebase credentials.

- Missing, invalid, expired, or revoked tokens return HTTP `401`.
- A valid token without `email_verified: true` returns HTTP `403`.
- Missing/invalid Firebase Admin configuration or unavailable verification
  certificates return HTTP `503`; requests fail closed.

Set `FIREBASE_SERVICE_ACCOUNT_JSON` only in the backend environment. It must
contain a service account for the same Firebase project as the frontend. Never
place this credential in a frontend `VITE_*` variable or commit it.

### Errors

Invalid requests return HTTP `422` with field-level messages and do not echo
submitted values:

```json
{"detail": "Invalid request", "errors": [{"field": "budget", "message": "..."}]}
```

An orchestrator/upstream failure returns HTTP `502` with a generic client-safe
message and the standard `status`, `mode`, `source`, and `data` fields. Cached
orchestrator successes retain their `source: "cache"` and are returned as
HTTP `200`.

## Setup and startup

From the repository root, install the backend dependencies:

```powershell
python -m pip install -r backend\requirements.txt
```

If `backend\.env` does not already exist, copy `backend\.env.example` to it;
do not overwrite an existing local file. Set `GEMINI_API_KEY` and
`FIREBASE_SERVICE_ACCOUNT_JSON` in the backend only. `GEMINI_MODEL` defaults
to `gemini-3.5-flash-lite`. `FRONTEND_ORIGINS` is a comma-separated list of
deployed frontend origins; localhost Vite origins on port 5173 are always
allowed.

For production, set `FRONTEND_ORIGINS` to the exact deployed frontend origins.
See the repository README and `docs/DEPLOYMENT.md` for Netlify and Render
configuration, Firebase authorized domains, and service-account setup.

Start the API from the repository root:

```powershell
python -m uvicorn backend.main:app --reload
```

The API is available at `http://127.0.0.1:8000`; OpenAPI docs are at
`http://127.0.0.1:8000/docs`.

## Tests

The focused API tests mock the orchestrator and do not require a Gemini key:

```powershell
python -m pytest backend\m3_tests\test_api.py -q
```

To run the complete M3 suite from the repository root, include `backend` on
`PYTHONPATH` so the existing M3 test imports resolve:

```powershell
$env:PYTHONPATH = (Resolve-Path backend).Path
python -m pytest backend\m3_tests -q
```
