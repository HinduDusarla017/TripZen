"""FastAPI entry point for the existing TripZen orchestrator."""

import logging
import os
from collections import OrderedDict, deque
from math import ceil
from pathlib import Path
from threading import Lock
from time import monotonic
from typing import Any

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Load the backend-local file before importing the AI modules.
logger = logging.getLogger(__name__)
ENV_FILE = Path(__file__).resolve().with_name(".env")
load_dotenv(dotenv_path=ENV_FILE, override=False)

from ai.ai_engine import DEFAULT_GEMINI_MODEL
from ai.orchestrator import plan_trip

from backend.schemas import DestinationRequest, ItineraryRequest, TripRequest

logger.info(
    "Gemini configuration: api_key_present=%s model=%s env_file_found=%s",
    bool(os.getenv("GEMINI_API_KEY")),
    os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL),
    ENV_FILE.is_file(),
)

DEFAULT_FRONTEND_ORIGINS = (
    "http://localhost:5173",
    "http://127.0.0.1:5173",
)
GENERATION_REQUESTS_PER_MINUTE = 10
GENERATION_RATE_WINDOW_SECONDS = 60
MAX_RATE_LIMIT_CLIENTS = 10_000
MAX_REQUEST_BODY_BYTES = 32 * 1024
_rate_limit_buckets: OrderedDict[str, deque[float]] = OrderedDict()
_rate_limit_lock = Lock()


def _enforce_generation_rate_limit(request: Request) -> None:
    """Limit Gemini-backed requests per client without trusting forwarded headers."""
    client_host = request.client.host if request.client else "unknown"
    now = monotonic()
    retry_after = 0

    with _rate_limit_lock:
        bucket = _rate_limit_buckets.get(client_host)
        if bucket is None:
            if len(_rate_limit_buckets) >= MAX_RATE_LIMIT_CLIENTS:
                _rate_limit_buckets.popitem(last=False)
            bucket = deque()
            _rate_limit_buckets[client_host] = bucket
        else:
            _rate_limit_buckets.move_to_end(client_host)

        cutoff = now - GENERATION_RATE_WINDOW_SECONDS
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()

        if len(bucket) >= GENERATION_REQUESTS_PER_MINUTE:
            retry_after = max(
                1,
                ceil(GENERATION_RATE_WINDOW_SECONDS - (now - bucket[0])),
            )
        else:
            bucket.append(now)

    if retry_after:
        raise HTTPException(
            status_code=429,
            detail="Too many trip-generation requests. Please retry later.",
            headers={"Retry-After": str(retry_after)},
        )


def _frontend_origins() -> list[str]:
    configured = os.getenv("FRONTEND_ORIGINS", "")
    return list(
        dict.fromkeys(
            [
                *DEFAULT_FRONTEND_ORIGINS,
                *(origin.strip() for origin in configured.split(",") if origin.strip()),
            ]
        )
    )


class RequestBodyTooLarge(Exception):
    """Raised when an incoming HTTP body exceeds the configured request limit."""


class RequestSizeLimitMiddleware:
    def __init__(self, app: Any, max_bytes: int) -> None:
        self.app = app
        self.max_bytes = max_bytes

    async def __call__(self, scope: dict[str, Any], receive: Any, send: Any) -> None:
        if scope["type"] != "http" or scope["method"] not in {"POST", "PUT", "PATCH"}:
            await self.app(scope, receive, send)
            return

        headers = dict(scope.get("headers", []))
        content_length = headers.get(b"content-length")
        if content_length:
            try:
                if int(content_length) > self.max_bytes:
                    await self._reject(scope, receive, send)
                    return
            except ValueError:
                pass

        received_bytes = 0

        async def receive_with_limit() -> dict[str, Any]:
            nonlocal received_bytes
            message = await receive()
            if message["type"] == "http.request":
                received_bytes += len(message.get("body", b""))
                if received_bytes > self.max_bytes:
                    raise RequestBodyTooLarge
            return message

        try:
            await self.app(scope, receive_with_limit, send)
        except RequestBodyTooLarge:
            await self._reject(scope, receive, send)

    async def _reject(self, scope: dict[str, Any], receive: Any, send: Any) -> None:
        response = JSONResponse(
            status_code=413,
            content={"detail": "Request body exceeds the 32 KiB limit."},
        )
        await response(scope, receive, send)


app = FastAPI(title="TripZen API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_frontend_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)
app.add_middleware(
    RequestSizeLimitMiddleware,
    max_bytes=MAX_REQUEST_BODY_BYTES,
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next: Any) -> Any:
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = (
        "camera=(), geolocation=(), microphone=()"
    )
    return response


@app.exception_handler(RequestValidationError)
async def request_validation_error_handler(
    _request: Request, error: RequestValidationError
) -> JSONResponse:
    """Return useful field errors without echoing submitted values."""
    errors = [
        {
            "field": ".".join(str(part) for part in item["loc"] if part != "body"),
            "message": item["msg"],
        }
        for item in error.errors()
    ]
    return JSONResponse(
        status_code=422,
        content={"detail": "Invalid request", "errors": errors},
    )


def _orchestrator_input(request: TripRequest) -> dict[str, Any]:
    return {
        "starting_location": request.starting_location,
        "budget": request.budget,
        "days": request.inclusive_days,
        "interests": ", ".join(request.interests),
        "traveller_category": request.traveller_category,
        "start_date": request.start_date.isoformat(),
        "end_date": request.end_date.isoformat(),
        "weather": None,
        "number_of_travellers": request.number_of_travellers,
        "preferred_destination": request.preferred_destination,
        "custom_requirements": request.custom_requirements,
        "travel_preferences": (
            request.travel_preferences.model_dump()
            if request.travel_preferences
            else None
        ),
    }


def _mark_unverified(
    response: dict[str, Any],
    *,
    requested_distance: float | None = None,
    is_itinerary: bool = False,
) -> dict[str, Any]:
    data = response.get("data")
    if not isinstance(data, dict):
        return response

    data["location_status"] = "unverified"
    if isinstance(data.get("destinations"), list):
        for destination in data["destinations"]:
            if isinstance(destination, dict):
                destination["location_status"] = "unverified"
                if "distance_km" in destination:
                    destination["distance_status"] = "ai_estimate_unverified"

    if not is_itinerary:
        return response

    if requested_distance is None:
        limitation = (
            "No route distance was provided. M3 transport and final budget "
            "estimates are unavailable; AI-generated distances and itinerary "
            "costs remain unverified estimates."
        )
        data["distance_status"] = "unavailable"
        data["distance_limitation"] = limitation
        existing_warning = data.get("integration_warning")
        if not isinstance(existing_warning, str) or not existing_warning:
            data["integration_warning"] = (
                "M3 integration unavailable because distance_km was not provided."
            )
    else:
        data["distance_km"] = requested_distance
        data["distance_status"] = "user_provided_unverified"

    return response


def _call_orchestrator(
    user_data: dict[str, Any],
    mode: str,
    *,
    requested_distance: float | None = None,
    is_itinerary: bool = False,
) -> JSONResponse | dict[str, Any]:
    try:
        response = plan_trip(user_data)
    except Exception:
        logger.exception("Trip planning orchestrator failed")
        return JSONResponse(
            status_code=502,
            content={
                "status": "error",
                "mode": mode,
                "source": "gemini",
                "message": "Trip planning is temporarily unavailable. Please try again.",
                "data": None,
            },
        )

    if not isinstance(response, dict):
        logger.error("Trip planning orchestrator returned a non-object response")
        return JSONResponse(
            status_code=502,
            content={
                "status": "error",
                "mode": mode,
                "source": "gemini",
                "message": "Trip planning is temporarily unavailable. Please try again.",
                "data": None,
            },
        )

    if response.get("status") != "success":
        logger.error(
            "Trip planning orchestrator returned an error status: "
            "mode=%s source=%s reason=%s",
            mode,
            response.get("source", "unknown"),
            response.get("message", "No diagnostic message returned"),
        )
        return JSONResponse(
            status_code=502,
            content={
                "status": "error",
                "mode": response.get("mode", mode),
                "source": response.get("source", "gemini"),
                "message": "Trip planning is temporarily unavailable. Please try again.",
                "data": None,
            },
        )

    return _mark_unverified(
        response,
        requested_distance=requested_distance,
        is_itinerary=is_itinerary,
    )


@app.get("/api/health")
def health() -> dict[str, str]:
    """Report API process health without contacting Gemini or M3."""
    return {"status": "ok", "service": "TripZen API"}


@app.post(
    "/api/destinations",
    dependencies=[Depends(_enforce_generation_rate_limit)],
)
def discover_destinations(request: DestinationRequest) -> Any:
    user_data = _orchestrator_input(request)
    # No destination key means the orchestrator runs destination_discovery mode.
    return _call_orchestrator(user_data, "destination_discovery")


@app.post(
    "/api/itinerary",
    dependencies=[Depends(_enforce_generation_rate_limit)],
)
def generate_itinerary(request: ItineraryRequest) -> Any:
    user_data = _orchestrator_input(request)
    user_data.update(
        {
            "destination": request.destination,
            "distance_km": request.distance_km,
            "activities_per_person_per_day": (
                request.activities_per_person_per_day
            ),
            "dietary_preference": request.dietary_preference,
            "include_weather": request.include_weather,
        }
    )
    return _call_orchestrator(
        user_data,
        "itinerary",
        requested_distance=request.distance_km,
        is_itinerary=True,
    )
