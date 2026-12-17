# TripZen deployment and local runbook

## Local development (Windows PowerShell)

Run both processes from `E:\TripZen\TripZen_Integrated`.

### Backend terminal

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
if (!(Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

Set `GEMINI_API_KEY` in `backend\.env` for AI destination and itinerary
generation. Set `FIREBASE_SERVICE_ACCOUNT_JSON` to the Firebase Admin
service-account JSON for authenticated trip generation. Keep that value
private and never commit it. `GEMINI_MODEL` is optional and defaults to
`gemini-3.5-flash-lite`. Then start the API:

```powershell
python -m uvicorn backend.main:app --reload
```

The health endpoint is `http://localhost:8000/api/health`; interactive API
documentation is at `http://localhost:8000/docs`.

### Frontend terminal

```powershell
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Set `VITE_API_BASE_URL=http://localhost:8000` and the six Firebase web
configuration values (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`,
`VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`,
`VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`) in
`.env.local`. These Firebase web settings are public client configuration;
never put the Gemini key or other server secrets in a `VITE_*` variable.

Start Vite in that terminal:

```powershell
npm run dev
```

Open the localhost URL printed by Vite, normally `http://localhost:5173`.

### Local quality checks

```powershell
npm run lint
npm run build
$env:PYTHONPATH = (Resolve-Path backend).Path
python -m pytest backend\m3_tests -q
```

## Render backend

Use the existing `render.yaml` as a Blueprint and leave the service root at
the repository root. Do not set the root directory to `backend/`, because
`backend.main` imports the sibling top-level `ai/` package.

The checked-in Blueprint configures:

- Runtime: Python, `PYTHON_VERSION=3.12.8`.
- Build command: `pip install -r backend/requirements.txt`.
- Start command: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`.
- Health check: `/api/health`.
- Auto-deploy: disabled.

Set these service environment variables in Render:

| Name | Required | Notes |
|---|---:|---|
| `GEMINI_API_KEY` | For AI generation | Store as a secret in Render; never use a frontend variable. |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.5-flash-lite`. |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Yes for generation API | Firebase Admin service-account JSON; store as a Render secret. |
| `FRONTEND_ORIGINS` | For deployed browser access | Exact comma-separated frontend origins, without trailing slashes. |

After deployment, request `https://<render-service-origin>/api/health` and
confirm HTTP 200. This endpoint confirms process health only; it does not
validate Gemini credentials or quota.

## Netlify frontend

Import the same repository into Netlify with the repository root as the base
directory. `netlify.toml` configures:

- Build command: `npm run build`.
- Publish directory: `dist`.
- Node.js: `22.12.0` (meets the Vite 8 minimum).
- SPA fallback: all paths serve `/index.html`, so React Router refreshes work.

Set the following Netlify environment variables for the deploy context:

| Name | Required | Notes |
|---|---:|---|
| `VITE_API_BASE_URL` | Yes | Render origin only, e.g. `https://<render-service-origin>`; do not append `/api`. |
| `VITE_FIREBASE_API_KEY` | Yes for auth | Firebase web application configuration. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes for auth | Firebase web application configuration. |
| `VITE_FIREBASE_PROJECT_ID` | Yes for auth | Firebase web application configuration. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Yes for auth | Firebase web application configuration. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Yes for auth | Firebase web application configuration. |
| `VITE_FIREBASE_APP_ID` | Yes for auth | Firebase web application configuration. |

Rebuild/redeploy after changing these values because Vite embeds them during
the build. The frontend client now uses localhost only in Vite development; production
builds show a clear configuration error if `VITE_API_BASE_URL` is absent or
uses a loopback host.

## Firebase Console actions

These settings require access to the Firebase project and are not changed by
repository edits:

1. Enable the Google and Email/Password providers under Authentication >
   Sign-in method.
2. Add the deployed Netlify hostname under Authentication > Settings >
   Authorized domains. Confirm localhost is permitted for local development.
3. Review the Firebase password policy and ensure it is compatible with the
   current UI's six-character minimum.
4. Configure the verification email template and test a real account flow.
5. Create or select a Firebase Admin service account with permission to verify
   Firebase Authentication tokens. Store its JSON securely in
   `FIREBASE_SERVICE_ACCOUNT_JSON` in the backend environment; do not commit
   the credential or paste it into source files.

The generation endpoints now verify Firebase ID tokens server-side, check
revocation, and require the verified-email claim. The frontend also refreshes
the current user's ID token and sends it as a Bearer token. The check is
authoritative on the backend; the frontend check is only an early UX message.
Until `FIREBASE_SERVICE_ACCOUNT_JSON` is configured, generation requests fail
closed with HTTP 503; `/api/health` remains available.

## Optional Vercel frontend

`vercel.json` is retained and contains an SPA rewrite and security headers.
If deploying the frontend to Vercel instead, use the repository root, build
command `npm run build`, output directory `dist`, and the same `VITE_*`
environment variables. Add the Vercel hostname to Firebase's authorized
domains. Do not use the Vercel hostname in Render CORS unless it is the active
frontend origin.

## Verification and troubleshooting

1. Check the backend health endpoint for HTTP 200.
2. Open the deployed frontend and refresh both `/` and `/planner`.
3. Confirm Netlify's `VITE_API_BASE_URL` is the backend origin and Render's
   `FRONTEND_ORIGINS` contains the exact frontend origin.
4. Try an invalid request in `/docs` and confirm FastAPI returns a validation
   response. Generation requests require a working Gemini key, network access,
   and available provider quota.
5. If the frontend reports that its API is not configured, add
   `VITE_API_BASE_URL` to the frontend build environment and redeploy.
6. If CORS blocks a request, correct `FRONTEND_ORIGINS`; do not use wildcard
   origins as a workaround.
7. If Render reports a missing `ai` package, restore the service root to the
   repository root rather than `backend/`.
8. If an API request is rate limited, wait for the `Retry-After` interval. The
   existing limiter is process-local and is not shared across multiple workers.

The previously used Netlify hostname responded during the repository audit;
the prior Render health check timed out. Neither dashboard settings nor a
successful live Gemini request can be confirmed from this workspace.
