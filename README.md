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

## Architecture

```text
React/Vite browser app
  ├─ Trip planner and Explore pages
  ├─ Itinerary and map views
  └─ fetch → FastAPI (/api/*)
        ├─ Pydantic request validation
        └─ AI orchestrator
             ├─ Gemini destination/itinerary generation
             ├─ Existing cache and budget optimization
             └─ M3 transport, accommodation, food, budget, weather
```

The browser receives only the API base URL; Gemini credentials are read by the
backend and must never be placed in a `VITE_*` variable.

## Requirements

- Node.js 20.19+ or 22.12+ and npm (Vite 8 requirement).
- Python 3.10 or later.
- A Gemini API key for AI destination and itinerary generation.

## Installation

Run commands from the repository root.

### Frontend

```powershell
npm ci
```

The Vite development server uses `http://localhost:5173` by default. To set a
different backend URL locally, create `.env.local` in the repository root:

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
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` locally and set the variables described below. Keep the
file private; it is ignored by Git.

## Environment variables

| Variable | Location | Required | Purpose |
|---|---|---:|---|
| `GEMINI_API_KEY` | `backend\.env` | Yes for AI | Gemini credential; backend only. |
| `GEMINI_MODEL` | `backend\.env` | No | Gemini model; defaults to `gemini-3.5-flash-lite`. |
| `FRONTEND_ORIGINS` | `backend\.env` | No | Comma-separated additional browser origins allowed by CORS. Local Vite origins remain allowed. |
| `VITE_API_BASE_URL` | root `.env.local` or build environment | No | Backend URL; defaults to `http://localhost:8000`. Never put secrets in this variable. |

For deployment, set `VITE_API_BASE_URL` to the public API origin at frontend
build time, and set `FRONTEND_ORIGINS` to the deployed frontend origin(s) on
the backend.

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

## API endpoints

- `GET /api/health` — backend process health; does not call Gemini or M3.
- `POST /api/destinations` — requires `starting_location`, total group
  `budget` in INR, `start_date`, `end_date`, non-empty `interests`,
  `traveller_category`, and `number_of_travellers`. Optional `days` must match
  the inclusive date duration.
- `POST /api/itinerary` — accepts the common fields plus `destination`,
  optional caller-supplied `distance_km` and
  `activities_per_person_per_day`, `dietary_preference`, and
  `include_weather`.

The generation endpoints allow 10 requests per client IP per rolling minute.
Excess calls receive HTTP `429` and a `Retry-After` header. The limiter is
in-process; multi-worker deployments need a shared gateway/load-balancer
limit. See [backend/API_INTEGRATION.md](./backend/API_INTEGRATION.md) for
request examples, response shapes, and error details.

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
- The API has no user authentication. Its per-process rate limit is not
  shared across workers or replicas.
- Configure production CORS origins, shared rate limiting, and monitoring
  before exposing the API publicly.
