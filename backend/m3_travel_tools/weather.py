"""Weather intelligence using the public Open-Meteo APIs."""

from datetime import date, datetime, timedelta, timezone
import json
import math
from typing import Mapping, Sequence
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
NETWORK_TIMEOUT_SECONDS = 10
MAX_FORECAST_DAYS = 16
SOURCE = "Open-Meteo"

_DAILY_VARIABLES = {
    "temperature_2m_max": "temperature_max_c",
    "temperature_2m_min": "temperature_min_c",
    "precipitation_probability_max": "precipitation_probability_percent",
    "weather_code": "weather_code",
    "wind_speed_10m_max": "wind_speed_max_kmh",
}
_THUNDERSTORM_CODES = {95, 96, 99}
_RAIN_CODES = set(range(51, 68)) | {80, 81, 82}
_SNOW_CODES = set(range(71, 78)) | {85, 86}
_FOG_CODES = {45, 48}


class WeatherDataError(Exception):
    """Base exception for unavailable or invalid Open-Meteo data."""


class WeatherAPIError(WeatherDataError):
    """Raised when an Open-Meteo request or response is unusable."""


class DestinationNotFoundError(WeatherDataError):
    """Raised when geocoding has no exact destination match."""


class AmbiguousDestinationError(WeatherDataError):
    """Raised when geocoding returns multiple exact destination matches."""


class ForecastUnavailableError(WeatherDataError):
    """Raised when forecast dates are outside the supported window."""


def _fetch_json(url: str, params: Mapping[str, str | int]) -> dict[str, object]:
    """Fetch a JSON object with a bounded timeout and validated response."""
    request_url = f"{url}?{urlencode(params)}"
    request = Request(request_url, headers={"Accept": "application/json"})

    try:
        with urlopen(request, timeout=NETWORK_TIMEOUT_SECONDS) as response:
            body = response.read()
    except HTTPError as exc:
        raise WeatherAPIError(f"{SOURCE} returned HTTP {exc.code}") from exc
    except (TimeoutError, URLError, OSError) as exc:
        if isinstance(exc, URLError) and isinstance(exc.reason, TimeoutError):
            message = "request timed out"
        elif isinstance(exc, TimeoutError):
            message = "request timed out"
        else:
            message = "connection failed"
        raise WeatherAPIError(f"{SOURCE} {message}: {exc}") from exc

    if not body:
        raise WeatherAPIError(f"{SOURCE} returned an empty response")
    try:
        payload = json.loads(body.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise WeatherAPIError(f"{SOURCE} returned invalid JSON") from exc
    if not isinstance(payload, dict):
        raise WeatherAPIError(f"{SOURCE} response must be a JSON object")
    if payload.get("error"):
        reason = payload.get("reason", "request rejected")
        raise WeatherAPIError(f"{SOURCE} error: {reason}")
    return payload


def _validate_coordinate(
    value: int | float, name: str, lower: float, upper: float
) -> float:
    """Validate a finite coordinate and return it as a float."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise TypeError(f"{name} must be a number")
    try:
        coordinate = float(value)
    except OverflowError as exc:
        raise ValueError(f"{name} must be between {lower} and {upper}") from exc
    if not math.isfinite(coordinate) or not lower <= coordinate <= upper:
        raise ValueError(f"{name} must be between {lower} and {upper}")
    return coordinate


def get_coordinates(
    destination: str, country_code: str = "IN"
) -> dict[str, str | float]:
    """Resolve an exact destination name to its location and coordinates.

    Fuzzy-only matches are not selected, and multiple exact matches raise an
    ambiguity error rather than silently choosing one.
    """
    if not isinstance(destination, str) or not destination.strip():
        raise ValueError("destination must be a non-empty string")
    if (
        not isinstance(country_code, str)
        or len(country_code) != 2
        or not country_code.isascii()
        or not country_code.isalpha()
    ):
        raise ValueError("country_code must be a two-letter country code")

    place_name = destination.strip()
    payload = _fetch_json(
        GEOCODING_URL,
        {
            "name": place_name,
            "count": 10,
            "language": "en",
            "format": "json",
            "countryCode": country_code.upper(),
        },
    )
    results = payload.get("results", [])
    if not isinstance(results, list):
        raise WeatherAPIError(f"{SOURCE} geocoding results were invalid")
    if not results:
        raise DestinationNotFoundError(
            f"No location found for {place_name!r} in {country_code.upper()}"
        )

    exact_matches = [
        item
        for item in results
        if isinstance(item, dict)
        and isinstance(item.get("name"), str)
        and item["name"].casefold() == place_name.casefold()
    ]
    if not exact_matches:
        if len(results) > 1:
            raise AmbiguousDestinationError(
                f"Multiple possible locations found for {place_name!r}; "
                "use a more specific destination name"
            )
        raise DestinationNotFoundError(
            f"No exact location match found for {place_name!r}"
        )
    if len(exact_matches) > 1:
        candidates = [
            ", ".join(
                str(part)
                for part in (item.get("name"), item.get("admin1"), item.get("country"))
                if part
            )
            for item in exact_matches
        ]
        raise AmbiguousDestinationError(
            f"Multiple exact locations found for {place_name!r}: "
            + "; ".join(candidates)
        )

    match = exact_matches[0]
    resolved_country = match.get("country_code")
    if (
        isinstance(resolved_country, str)
        and resolved_country.upper() != country_code.upper()
    ):
        raise DestinationNotFoundError(
            f"No location found for {place_name!r} in {country_code.upper()}"
        )
    try:
        resolved_name = match["name"]
        latitude = _validate_coordinate(match["latitude"], "latitude", -90, 90)
        longitude = _validate_coordinate(match["longitude"], "longitude", -180, 180)
    except (KeyError, TypeError, ValueError) as exc:
        raise WeatherAPIError(
            f"{SOURCE} returned an invalid location for {place_name!r}"
        ) from exc
    if not isinstance(resolved_name, str):
        raise WeatherAPIError(f"{SOURCE} returned an invalid location name")

    return {
        "name": resolved_name,
        "latitude": latitude,
        "longitude": longitude,
    }


def _parse_iso_date(value: str, name: str) -> date:
    """Parse a strict YYYY-MM-DD date string."""
    if not isinstance(value, str):
        raise TypeError(f"{name} must be an ISO date string")
    try:
        parsed = date.fromisoformat(value)
    except ValueError as exc:
        raise ValueError(f"{name} must use YYYY-MM-DD format") from exc
    if parsed.isoformat() != value:
        raise ValueError(f"{name} must use YYYY-MM-DD format")
    return parsed


def _as_optional_number(value: object, name: str) -> float | None:
    """Validate an optional finite API measurement."""
    if value is None:
        return None
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise WeatherAPIError(f"{SOURCE} returned an invalid {name}")
    try:
        result = float(value)
    except OverflowError as exc:
        raise WeatherAPIError(f"{SOURCE} returned an invalid {name}") from exc
    if not math.isfinite(result):
        raise WeatherAPIError(f"{SOURCE} returned an invalid {name}")
    return result


def _current_utc_date() -> date:
    """Return today's date in UTC for forecast-window validation."""
    return datetime.now(timezone.utc).date()


def get_weather_forecast(
    latitude: int | float,
    longitude: int | float,
    start_date: str,
    end_date: str,
) -> dict[str, object]:
    """Fetch daily weather observations for a supported forecast date range.

    The result contains only dates and values returned by Open-Meteo. Missing
    days or measurements are represented as incomplete coverage, not invented
    values.
    """
    latitude_value = _validate_coordinate(latitude, "latitude", -90, 90)
    longitude_value = _validate_coordinate(longitude, "longitude", -180, 180)
    start = _parse_iso_date(start_date, "start_date")
    end = _parse_iso_date(end_date, "end_date")
    if start > end:
        raise ValueError("start_date must be on or before end_date")

    today = _current_utc_date()
    latest_supported = today + timedelta(days=MAX_FORECAST_DAYS - 1)
    if start < today or end > latest_supported:
        raise ForecastUnavailableError(
            f"Forecast dates must be between {today.isoformat()} and "
            f"{latest_supported.isoformat()}"
        )

    payload = _fetch_json(
        FORECAST_URL,
        {
            "latitude": latitude_value,
            "longitude": longitude_value,
            "daily": ",".join(_DAILY_VARIABLES),
            "start_date": start.isoformat(),
            "end_date": end.isoformat(),
            "timezone": "auto",
            "temperature_unit": "celsius",
            "wind_speed_unit": "kmh",
        },
    )
    daily = payload.get("daily")
    if not isinstance(daily, dict) or not isinstance(daily.get("time"), list):
        raise WeatherAPIError(f"{SOURCE} response did not contain daily forecasts")
    dates = daily["time"]
    if not dates:
        raise ForecastUnavailableError(f"{SOURCE} returned no forecast dates")

    expected_dates = {
        (start + timedelta(days=offset)).isoformat()
        for offset in range((end - start).days + 1)
    }
    forecasts_by_date: dict[str, dict[str, object]] = {}
    incomplete_measurements = False

    for index, forecast_date in enumerate(dates):
        if not isinstance(forecast_date, str):
            raise WeatherAPIError(f"{SOURCE} returned an invalid forecast date")
        try:
            parsed_date = date.fromisoformat(forecast_date)
        except ValueError as exc:
            raise WeatherAPIError(
                f"{SOURCE} returned an invalid forecast date"
            ) from exc
        if parsed_date.isoformat() != forecast_date:
            raise WeatherAPIError(f"{SOURCE} returned an invalid forecast date")
        if forecast_date not in expected_dates:
            continue
        if forecast_date in forecasts_by_date:
            raise WeatherAPIError(f"{SOURCE} returned a duplicate forecast date")

        forecast: dict[str, object] = {"date": forecast_date}
        for api_key, output_key in _DAILY_VARIABLES.items():
            values = daily.get(api_key)
            if not isinstance(values, list) or index >= len(values):
                forecast[output_key] = None
                incomplete_measurements = True
                continue
            value = values[index]
            if output_key == "weather_code":
                if value is None:
                    forecast[output_key] = None
                    incomplete_measurements = True
                elif isinstance(value, bool) or not isinstance(value, int):
                    raise WeatherAPIError(f"{SOURCE} returned an invalid weather code")
                else:
                    forecast[output_key] = value
            else:
                parsed_value = _as_optional_number(value, output_key)
                forecast[output_key] = parsed_value
                if parsed_value is None:
                    incomplete_measurements = True
        forecasts_by_date[forecast_date] = forecast

    if not forecasts_by_date:
        raise ForecastUnavailableError(
            f"{SOURCE} returned no forecasts in the requested date range"
        )

    missing_dates = sorted(expected_dates - forecasts_by_date.keys())
    is_partial = bool(missing_dates) or incomplete_measurements
    if missing_dates and incomplete_measurements:
        error = "Forecast coverage has missing dates and measurements"
    elif missing_dates:
        error = "Forecast coverage is missing one or more requested dates"
    elif incomplete_measurements:
        error = "Forecast coverage has one or more missing measurements"
    else:
        error = None

    return {
        "forecast": [forecasts_by_date[key] for key in sorted(forecasts_by_date)],
        "data_status": "partial" if is_partial else "live",
        "error": error,
        "source": SOURCE,
        "fetched_at": datetime.now(timezone.utc).isoformat(),
    }


def generate_weather_advice(
    daily_forecast: Sequence[Mapping[str, object]],
) -> dict[str, list[str]]:
    """Create practical travel and packing suggestions from daily forecasts."""
    has_rain = False
    has_heat = False
    has_thunderstorm = False
    has_snow = False
    has_cold = False
    has_fog = False

    for day_forecast in daily_forecast:
        weather_code = day_forecast.get("weather_code")
        if isinstance(weather_code, int) and not isinstance(weather_code, bool):
            has_rain = has_rain or weather_code in _RAIN_CODES
            has_thunderstorm = has_thunderstorm or weather_code in _THUNDERSTORM_CODES
            has_snow = has_snow or weather_code in _SNOW_CODES
            has_fog = has_fog or weather_code in _FOG_CODES

        precipitation = day_forecast.get("precipitation_probability_percent")
        if isinstance(precipitation, (int, float)) and not isinstance(
            precipitation, bool
        ):
            has_rain = has_rain or precipitation >= 40

        maximum = day_forecast.get("temperature_max_c")
        minimum = day_forecast.get("temperature_min_c")
        if isinstance(maximum, (int, float)) and not isinstance(maximum, bool):
            has_heat = has_heat or maximum >= 35
        if isinstance(minimum, (int, float)) and not isinstance(minimum, bool):
            has_cold = has_cold or minimum <= 10

    advice: list[str] = []
    packing: list[str] = []
    if daily_forecast:
        advice.append(
            "Forecasts can change; check local conditions and official advisories. "
            "This guidance cannot guarantee safety."
        )
        packing.append("Pack layers suitable for the forecast temperatures.")
    if has_thunderstorm:
        advice.append(
            "Avoid exposed outdoor activities during forecast thunderstorms; "
            "consider sheltered indoor alternatives."
        )
        packing.append("Consider waterproof outerwear for unsettled conditions.")
    elif has_rain:
        advice.append(
            "Plan indoor alternatives such as museums or covered attractions "
            "during periods of rain."
        )
        packing.append("Pack a compact umbrella or a waterproof jacket.")
    if has_fog:
        advice.append(
            "Use caution in low visibility, check local conditions, and avoid "
            "unnecessary early-morning driving during dense fog."
        )
    if has_heat:
        advice.append(
            "Schedule strenuous outdoor activities for the morning and seek "
            "shade or indoor breaks during the hottest hours."
        )
        packing.append(
            "Pack sun protection, including a hat, sunscreen, and water bottle."
        )
    if has_snow:
        advice.append(
            "Allow extra time for travel and favor flexible, sheltered plans "
            "during forecast snow."
        )
        packing.append("Pack warm, water-resistant layers and suitable footwear.")
    elif has_cold:
        packing.append("Pack a warm layer for cooler mornings and evenings.")

    return {"travel_advice": advice, "packing_suggestions": packing}


def get_weather_insights(
    destination: str,
    start_date: str,
    end_date: str,
    country_code: str = "IN",
) -> dict[str, object]:
    """Combine location resolution, forecast data, and practical travel advice."""
    result: dict[str, object] = {
        "destination": destination,
        "coordinates": None,
        "forecast": [],
        "travel_advice": [],
        "packing_suggestions": [],
        "data_status": "unavailable",
        "source": SOURCE,
        "fetched_at": None,
        "error": None,
    }

    try:
        location = get_coordinates(destination, country_code)
    except (WeatherDataError, TypeError, ValueError) as exc:
        result["error"] = str(exc)
        return result

    result.update(
        {
            "destination": location["name"],
            "coordinates": {
                "latitude": location["latitude"],
                "longitude": location["longitude"],
            },
        }
    )
    try:
        forecast_result = get_weather_forecast(
            location["latitude"],
            location["longitude"],
            start_date,
            end_date,
        )
    except (WeatherDataError, TypeError, ValueError) as exc:
        result["error"] = str(exc)
        return result

    forecast = forecast_result["forecast"]
    if not isinstance(forecast, list):
        raise WeatherAPIError("Forecast result had an invalid shape")
    advice = generate_weather_advice(forecast)
    result.update(
        {
            "forecast": forecast,
            "travel_advice": advice["travel_advice"],
            "packing_suggestions": advice["packing_suggestions"],
            "data_status": forecast_result["data_status"],
            "fetched_at": forecast_result["fetched_at"],
            "error": forecast_result["error"],
        }
    )
    return result
