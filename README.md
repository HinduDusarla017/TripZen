# TripZen

TripZen is an AI-assisted travel planner for exploring destinations in India,
building day-wise itineraries, and comparing group travel costs. The React
frontend connects to a FastAPI backend; Gemini generates destination and
itinerary suggestions, while M3 provides deterministic transport,
accommodation, food, and budget estimates. Weather forecasts are fetched from
Open-Meteo when available.

## Problem and solution

Planning a group trip often means comparing destinations, routes, stays, food,
weather, and costs across separate sources. TripZen brings those planning
steps into one flow: enter dates, origin, interests, traveller category, group
size, and a per-person budget; review AI recommendations; then generate an
itinerary with group-level estimates and clearly marked uncertainty.

## Features

- Destination discovery personalized by origin, dates, interests, and
  traveller category.
- Optional destination search and custom journey requirements to tailor
  recommendations and itineraries across traveller categories.
- Per-person budget input with the corresponding total group budget.
- AI-generated, day-wise itineraries with travel tips and availability checks.
- M3 transport, accommodation, food, and budget-optimization estimates.
- Open-Meteo weather data with explicit live, partial, unavailable, and
  not-requested statuses.
- Curated destination pages, maps, and responsive React interface.
- Loading, retry, and error states when backend requests fail.

## Technology stack

- Frontend: React, Vite, React Router, Tailwind CSS, Leaflet.
- Backend: Python, FastAPI, Pydantic, Uvicorn.
- AI: Gemini API, called only by the backend.
- Travel intelligence: TripZen M3 Python modules.
- Weather: Open-Meteo geocoding and forecast APIs.
- Authentication: Firebase Authentication (Google and email/password).

## Architecture

```text
React/Vite browser app
  ├─ Trip planner and Explore pages
  ├─ Itinerary and map views
  └─ fetch → FastAPI (/api/*)
        ├─ Pydantic request validation
        └─ AI orchestrator
             ├─ Gemini destination/itinerary generation
             ├─ Firebase ID-token and verified-email checks
             ├─ Existing cache and budget optimization
             └─ M3 transport, accommodation, food, budget, weather
```

## Repository structure

```text
src/                         React application, pages, Firebase, and API client
ai/                          Gemini integration and trip orchestration
backend/                     FastAPI application, schemas, and M3 tools
backend/m3_tests/             Backend and travel-estimate tests
public/                       Static images and icons
docs/                         Project audit and deployment instructions
```

The browser receives only the API base URL and Firebase web configuration.
Gemini and Firebase Admin credentials are read by the backend and must never
be placed in a `VITE_*` variable. Generation endpoints require a valid Firebase
ID token and a verified email. Travel DNA is currently stored per Firebase UID
in the browser's local storage; it is not synchronized between devices or
stored in Supabase.

## Requirements

- Node.js 20.19+ or 22.12+ and npm (Vite 8 requirement).
- Python 3.10 or later.
- A Gemini API key for AI destination and itinerary generation.

## Installation

Run commands from the repository root.

### Frontend

```powershell
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Set the Firebase web configuration in `.env.local`. For local development,
the backend URL defaults to `http://localhost:8000`; set a different URL in
`.env.local` only if needed:

```dotenv
VITE_API_BASE_URL=http://localhost:8000
```

This value is public frontend configuration, not a secret. Vite embeds it at
build time.

### Backend

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
if (!(Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

Edit `backend\.env` locally and set the variables described below. Keep the
file private; it is ignored by Git. The conditional copy preserves existing
local keys and settings.

## Environment variables

| Variable | Location | Required | Purpose |
|---|---|---:|---|
| `GEMINI_API_KEY` | `backend\.env` | Yes for AI | Gemini credential; backend only. |
| `GEMINI_MODEL` | `backend\.env` | No | Gemini model; defaults to `gemini-3.5-flash-lite`. |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | `backend\.env` | Yes for generation API | Firebase Admin service-account JSON; private backend credential. |
| `FRONTEND_ORIGINS` | `backend\.env` | Required for deployed browser access | Comma-separated frontend origins allowed by CORS. Local Vite origins remain allowed. |
| `VITE_API_BASE_URL` | root `.env.local` or frontend build environment | Required for deployment; optional locally | Backend URL; defaults to `http://localhost:8000` only during Vite development. Production rejects missing or loopback URLs. Never put secrets in this variable. |
| `VITE_FIREBASE_API_KEY` | root `.env.local` or build environment | Yes for auth | Firebase web app configuration. |
| `VITE_FIREBASE_AUTH_DOMAIN` | root `.env.local` or build environment | Yes for auth | Firebase Authentication domain. |
| `VITE_FIREBASE_PROJECT_ID` | root `.env.local` or build environment | Yes for auth | Firebase project identifier. |
| `VITE_FIREBASE_STORAGE_BUCKET` | root `.env.local` or build environment | Yes for auth | Firebase storage bucket configuration. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | root `.env.local` or build environment | Yes for auth | Firebase messaging sender configuration. |
| `VITE_FIREBASE_APP_ID` | root `.env.local` or build environment | Yes for auth | Firebase web application identifier. |

For deployment, set `VITE_API_BASE_URL` to the public API origin at frontend
build time, and set `FRONTEND_ORIGINS` to the deployed frontend origin(s) on
the backend. Copy the Firebase web configuration from Firebase Console; these
frontend values are public configuration, not private server credentials.

## Start the application

Start the backend from the repository root:

```powershell
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.main:app --reload
```

Start the frontend in a second terminal:

```powershell
npm run dev
```

Open the Vite URL shown in the terminal. The backend health endpoint is
`http://localhost:8000/api/health`; interactive API documentation is at
`http://localhost:8000/docs`. Use `--reload` only for development.

## Production deployment

The primary deployment configuration is Netlify for the frontend
(`netlify.toml`) and Render for the backend (`render.yaml`). `vercel.json` is
retained for an optional Vercel deployment and does not affect Netlify.
The previously used Netlify hostname, [tripzen1.netlify.app](https://tripzen1.netlify.app),
responded during the audit; its connection to the current backend and current
workspace build has not been verified.

### Netlify frontend

1. Import the repository into Netlify with the repository root as the base
   directory. `netlify.toml` configures `npm run build`, `dist`, Node.js
   22.12.0, and the SPA route fallback.
2. Set `VITE_API_BASE_URL` to the backend service origin (without `/api`) and
   provide the six `VITE_FIREBASE_*` web configuration values in the Netlify
   site's environment settings. Rebuild after changing these build-time values.
3. Add the deployed Netlify hostname to Firebase Authentication's authorized
   domains and enable the required sign-in providers.

### Render backend

1. Create a Blueprint instance from `render.yaml` with the repository root as
   the service root. Do not set `backend/` as the root directory: the `ai/`
   package is also required.
2. Set `GEMINI_API_KEY` as a secret in the Render service environment. Set
   `GEMINI_MODEL` if using a model other than the configured default.
3. Set `FRONTEND_ORIGINS` to the exact comma-separated deployed frontend
   origin(s), without trailing slashes. The backend also permits the two
   localhost Vite origins.
4. The Blueprint installs `backend/requirements.txt`, starts
   `backend.main:app` on `0.0.0.0:$PORT`, and checks `/api/health`. Automatic
   deployment is disabled in the existing configuration.

See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for dashboard steps,
environment variables, verification, and troubleshooting.

### Optional Vercel frontend

`vercel.json` retains the SPA rewrite and security headers for a Vercel
deployment. Configure the repository root, `npm run build`, `dist`, the same
frontend environment variables, and the Vercel hostname in Firebase Auth.

CORS is not an authorization boundary. The generation endpoints verify Firebase
ID tokens and require verified email claims; keep the Firebase Admin
service-account JSON private. The IP rate limit remains process-local, so
configure shared rate limiting and monitoring before public launch.

## API endpoints

- `GET /api/health` — backend process health; does not call Gemini or M3.
- `POST /api/destinations` — requires `starting_location`, total group
  `budget` in INR, `start_date`, `end_date`, non-empty `interests`,
  `traveller_category`, and `number_of_travellers`. Optional `days` must match
  the inclusive date duration. Optional `preferred_destination` and
  `custom_requirements` tailor the recommendations and itinerary.
- `POST /api/itinerary` — accepts the common fields plus `destination`,
  optional caller-supplied `distance_km` and
  `activities_per_person_per_day`, `dietary_preference`, and
  `include_weather`. Both generation endpoints accept optional
  `preferred_destination` and `custom_requirements` preferences.

The generation endpoints allow 10 requests per client IP per rolling minute.
Excess calls receive HTTP `429` and a `Retry-After` header. The limiter is
in-process; multi-worker deployments need a shared gateway/load-balancer
limit. Request bodies are capped at 32 KiB and string/list fields are bounded.
See [backend/API_INTEGRATION.md](./backend/API_INTEGRATION.md) for request
examples, response shapes, and error details.

## Testing and quality checks

Frontend:

```powershell
npm run lint
npm run build
```

Backend, from the repository root with the virtual environment active:

```powershell
$env:PYTHONPATH = (Resolve-Path backend).Path
python -m pytest backend\m3_tests -q
```

The API tests mock the orchestrator and do not require a Gemini key. M3 tests
cover deterministic travel estimates and weather behavior; some M3 test cases
mock external weather calls.

## Known limitations

- AI recommendations, destinations, distances, itinerary details, and AI
  costs are unverified estimates, not bookings or live quotes.
- M3 transport, accommodation, food, and budget outputs use documented
  assumptions; provider routes, schedules, availability, and actual prices
  require independent verification.
- Weather can be live, partial, unavailable, or not requested. An unavailable
  forecast is not replaced with fabricated data.
- Gemini generation requires a valid backend key, network access, and
  available provider quota.
- Travel DNA preferences are local to the current browser and are sent to the
  backend only with trip-generation requests; they are not cloud-synchronized.
- Firebase Authentication is required for trip generation; Firebase Admin
  service-account credentials must be configured on the backend. Curated pages
  remain accessible to signed-in users while the API enforces verified email.
- The per-process rate limit is not shared across workers or replicas.
- Configure production CORS origins, shared rate limiting, and monitoring
  before exposing the API publicly.

## Credits

TripZen is credited to Team Code_Trio, as shown in the application.
