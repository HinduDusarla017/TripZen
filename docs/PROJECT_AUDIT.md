# TripZen project audit

- **Audit date:** 2026-12-17
- **Workspace:** `E:\TripZen\TripZen_Integrated`
- **Branch:** `main` (working tree already contained edits in
`src/firebase/firebase.js` and `src/main.jsx`; both were preserved)

## Baseline and verified state

- Frontend lint: `npm run lint` passed.
- Frontend production build: `npm run build` passed. Vite reported one
  application chunk above its 500 kB advisory threshold.
- Backend tests: 81 passed and 21 subtests passed with
  `PYTHONPATH` set to the `backend` directory. Running the tests without that
  path fails collection because the existing tests import `m3_travel_tools`
  and `demo_m3` as top-level modules.
- Local FastAPI startup: `backend.main:app` started; `/api/health` and `/docs`
  both returned HTTP 200.
- Netlify site `https://tripzen1.netlify.app` and its `/planner` route returned
  HTTP 200 during this audit. This confirms reachability, not that the live
  deployment matches the current workspace.
- Historical Render health URL did not respond within the 15-second network
  check. Its current health is therefore unverified, not confirmed down.
- The default Gemini model is `gemini-3.5-flash-lite`; Google's current model
  documentation lists it as a supported GenerateContent model
  ([model list](https://aistudio.google.com/docs/latest-model?generate-content=true)).
- No private environment file was tracked in Git history; sanitized
  `.env.example` files are intentionally tracked. The credential-pattern scan
  found no matches. The history check is limited to the patterns scanned;
  history was not rewritten. Secret values were not printed.

## Findings

1. **Production API URL could silently fall back to localhost.** The API client
   used `http://localhost:8000` whenever `VITE_API_BASE_URL` was missing,
   including production builds, and local env files can contain a loopback
   address. The client now keeps localhost only for development and rejects
   missing or loopback production API configuration before making a request.
2. **Netlify deployment configuration was missing.** The repository had a
   Vercel rewrite and Render Blueprint, but no Netlify build/publish/SPA
   configuration. `netlify.toml` now defines the Vite build, `dist` output,
   supported Node runtime, and route fallback.
3. **Generation API access now requires verified Firebase users.** Both
   generation endpoints verify Firebase ID tokens, check revocation, and
   require `email_verified=true`. The check fails closed if the Firebase Admin
   service-account JSON is absent or invalid; it must be configured privately
   in Render before generation works there.
4. **Dynamic map coverage is destination-only.** Generated itineraries now
   show an Open-Meteo-geocoded destination pin when bounded coordinates are
   available; geocoding failure leaves the itinerary usable and displays an
   explicit unavailable state. The AI does not provide verified coordinates
   for each attraction, so the map does not draw itinerary stops or infer road
   routes. Curated itinerary map lines are labelled visual guides, not routes.
5. **Live provider integration was not tested.** The local backend environment
   has a Gemini key configured, but the key was not used for a live request.
   `FIREBASE_SERVICE_ACCOUNT_JSON` is absent or empty in the local backend
   configuration, so authenticated generation fails closed with HTTP 503
   until it is supplied. Firebase token behavior is unit-tested with mocked
   claims; no live Firebase or Gemini integration is claimed.
6. **The legacy `ai/geo_validator.py` module is unused.** No project call sites
   reference it, and its Nominatim lookup currently suppresses all exceptions
   and returns `None`. Dynamic destination pins instead use the existing
   exact-match Open-Meteo geocoder; attraction coordinates remain unavailable.
7. **Budget and weather behavior has focused tests and explicit statuses.**
   M3 computes group costs from caller-provided estimates, reports an
   over-budget result rather than altering the user's budget, and isolates
   weather failure from the estimate. Forecasts are limited to Open-Meteo's
   supported date window.
8. **Deployment status remains partly unverified.** Netlify answered HTTP 200.
   The historical Render URL timed out during this check. Dashboard settings,
   Firebase Admin credentials, authorized domains, provider configuration,
   and live provider integration cannot be verified from the repository alone.

## Final verification after changes

- `npm run lint`: passed with no lint diagnostics.
- `npm run build`: passed. Vite still warns that the generated application
  chunk is about 507 kB, slightly above its advisory 500 kB threshold.
- `$env:PYTHONPATH = (Resolve-Path backend).Path; .\.venv\Scripts\python.exe
  -m pytest backend\m3_tests -q`: 81 passed, 21 subtests passed. One existing
  Starlette `TestClient` / `httpx` deprecation warning remains.
- Local `backend.main:app` startup succeeded. `/api/health` and `/docs`
  returned HTTP 200. A valid discovery request without a token returned HTTP
  401; a placeholder token with no Firebase Admin configuration returned HTTP
  503, confirming the local backend fails closed. OpenAPI includes Bearer
  authorization for generation endpoints.
- `netlify.toml` parsed as valid TOML; `render.yaml` parsed as valid YAML;
  `pip check` and `git diff --check` passed.
- The production bundle includes API configuration/loopback guards and sends a
  Bearer token. No live deploy was made.
- Firebase Admin was installed after adding it to `backend/requirements.txt`;
  frontend dependencies were already present.
- The full 14-scenario acceptance matrix and page-by-page visual/accessibility
  testing were not completed. Automated checks and targeted API tests do not
  establish real Gemini, Firebase, or end-to-end browser behavior.

## Configuration and runtime notes

- The root `.env` and `.env.local` had the same seven parsed keys and values.
  `.env.local` has Vite priority and is the preferred frontend file; the
  redundant root `.env` was removed, preserving the existing `.env.local`.
  `backend/.env` was left in place. Its values were not printed.
- `.env.example` and `backend/.env.example` remain sanitized and trackable.
  `.gitignore` excludes private env files, service-account/private-key files,
  caches, build outputs, logs, and common temporary files.
- The unused Vite starter assets `src/assets/hero.png`, `react.svg`, and
  `vite.svg` had no source references and were removed. No project files were
  moved. Sibling `TripZen` and `M3_Backup_20261211_202726` folders are outside
  this checkout and were not touched.
- The existing Render Blueprint uses the repository root, Python 3.12.8,
  `backend/requirements.txt`, `uvicorn backend.main:app --host 0.0.0.0 --port
  $PORT`, and `/api/health`. This includes the sibling root-level `ai/`
  package.
- Python modules are importable in the selected project environment; backend
  tests require `PYTHONPATH=backend` because of their legacy top-level test
  imports.
- `vercel.json` is retained for optional Vercel hosting. It does not conflict
  with Netlify's separate `netlify.toml`.
- Firebase web configuration uses `VITE_FIREBASE_*`; Gemini credentials belong
  only in backend environment settings.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the exact hosting and local setup
instructions and unresolved manual actions.
