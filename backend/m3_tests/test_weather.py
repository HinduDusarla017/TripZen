"""Offline tests for Open-Meteo weather intelligence."""

from datetime import datetime, timedelta, timezone
import json
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from m3_travel_tools.weather import (
    AmbiguousDestinationError,
    DestinationNotFoundError,
    ForecastUnavailableError,
    WeatherAPIError,
    generate_weather_advice,
    get_coordinates,
    get_weather_forecast,
    get_weather_insights,
)


class FakeResponse:
    """Small context-managed response object for mocking urllib."""

    def __init__(self, body: bytes) -> None:
        self.body = body

    def __enter__(self) -> "FakeResponse":
        return self

    def __exit__(self, *args: object) -> None:
        return None

    def read(self) -> bytes:
        return self.body


def geocoding_response(
    name: str = "Pune", latitude: float = 18.5204, longitude: float = 73.8567
) -> bytes:
    return json.dumps(
        {
            "results": [
                {
                    "name": name,
                    "latitude": latitude,
                    "longitude": longitude,
                    "country_code": "IN",
                }
            ]
        }
    ).encode()


def weather_response(
    dates: list[str],
    *,
    temperatures_max: list[float | None] | None = None,
    temperatures_min: list[float | None] | None = None,
    precipitation: list[int | None] | None = None,
    weather_codes: list[int | None] | None = None,
    wind_speeds: list[float | None] | None = None,
) -> bytes:
    count = len(dates)
    return json.dumps(
        {
            "daily": {
                "time": dates,
                "temperature_2m_max": temperatures_max or [30.0] * count,
                "temperature_2m_min": temperatures_min or [20.0] * count,
                "precipitation_probability_max": precipitation or [10] * count,
                "weather_code": weather_codes or [1] * count,
                "wind_speed_10m_max": wind_speeds or [12.0] * count,
            }
        }
    ).encode()


class WeatherIntelligenceTests(unittest.TestCase):
    def setUp(self) -> None:
        utc_today = datetime.now(timezone.utc).date()
        self.tomorrow = utc_today + timedelta(days=1)
        self.day_after = self.tomorrow + timedelta(days=1)

    @patch("m3_travel_tools.weather.urlopen")
    def test_successful_geocoding_returns_resolved_location(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        mock_urlopen.return_value = FakeResponse(geocoding_response())

        result = get_coordinates("Pune")

        self.assertEqual(
            result,
            {"name": "Pune", "latitude": 18.5204, "longitude": 73.8567},
        )
        query = parse_qs(urlparse(mock_urlopen.call_args.args[0].full_url).query)
        self.assertEqual(query["countryCode"], ["IN"])
        self.assertEqual(mock_urlopen.call_args.kwargs["timeout"], 10)

    @patch("m3_travel_tools.weather.urlopen")
    def test_unknown_destination_raises_clear_error(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        mock_urlopen.return_value = FakeResponse(b'{"results":[]}')

        with self.assertRaises(DestinationNotFoundError):
            get_coordinates("Nowhere")

    @patch("m3_travel_tools.weather.urlopen")
    def test_ambiguous_destination_is_not_silently_selected(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        body = json.dumps(
            {
                "results": [
                    {"name": "Pune", "latitude": 18.5, "longitude": 73.8},
                    {"name": "Pune", "latitude": 20.1, "longitude": 75.2},
                ]
            }
        ).encode()
        mock_urlopen.return_value = FakeResponse(body)

        with self.assertRaises(AmbiguousDestinationError):
            get_coordinates("Pune")

    @patch("m3_travel_tools.weather.urlopen")
    def test_successful_weather_response_uses_requested_units_and_timezone(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        mock_urlopen.return_value = FakeResponse(
            weather_response([self.tomorrow.isoformat()])
        )

        result = get_weather_forecast(
            18.5204,
            73.8567,
            self.tomorrow.isoformat(),
            self.tomorrow.isoformat(),
        )

        self.assertEqual(result["data_status"], "live")
        self.assertEqual(len(result["forecast"]), 1)
        self.assertEqual(
            result["forecast"][0],
            {
                "date": self.tomorrow.isoformat(),
                "temperature_max_c": 30.0,
                "temperature_min_c": 20.0,
                "precipitation_probability_percent": 10.0,
                "weather_code": 1,
                "wind_speed_max_kmh": 12.0,
            },
        )
        query = parse_qs(urlparse(mock_urlopen.call_args.args[0].full_url).query)
        self.assertEqual(query["timezone"], ["auto"])
        self.assertEqual(query["temperature_unit"], ["celsius"])
        self.assertEqual(query["wind_speed_unit"], ["kmh"])
        self.assertEqual(query["start_date"], [self.tomorrow.isoformat()])
        self.assertEqual(query["end_date"], [self.tomorrow.isoformat()])

    @patch("m3_travel_tools.weather.urlopen")
    def test_successful_insights_combine_location_forecast_and_advice(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        mock_urlopen.side_effect = [
            FakeResponse(geocoding_response()),
            FakeResponse(weather_response([self.tomorrow.isoformat()])),
        ]

        result = get_weather_insights(
            "Pune", self.tomorrow.isoformat(), self.tomorrow.isoformat()
        )

        self.assertEqual(result["destination"], "Pune")
        self.assertEqual(
            result["coordinates"],
            {"latitude": 18.5204, "longitude": 73.8567},
        )
        self.assertEqual(result["data_status"], "live")
        self.assertEqual(result["source"], "Open-Meteo")
        self.assertIsNotNone(result["fetched_at"])
        self.assertIsNone(result["error"])
        self.assertEqual(len(result["forecast"]), 1)
        json.dumps(result)

    def test_rain_recommends_indoor_alternatives_and_rain_gear(self) -> None:
        advice = generate_weather_advice(
            [
                {
                    "date": self.tomorrow.isoformat(),
                    "precipitation_probability_percent": 80,
                    "weather_code": 61,
                    "temperature_max_c": 24.0,
                    "temperature_min_c": 18.0,
                }
            ]
        )

        self.assertTrue(
            any("indoor alternatives" in item for item in advice["travel_advice"])
        )
        self.assertTrue(any("umbrella" in item for item in advice["packing_suggestions"]))

    def test_extreme_heat_recommends_morning_activities(self) -> None:
        advice = generate_weather_advice(
            [
                {
                    "temperature_max_c": 38.0,
                    "temperature_min_c": 25.0,
                    "precipitation_probability_percent": 0,
                    "weather_code": 0,
                }
            ]
        )

        self.assertTrue(any("morning" in item for item in advice["travel_advice"]))
        self.assertTrue(
            any("sun protection" in item for item in advice["packing_suggestions"])
        )

    def test_thunderstorms_warn_against_exposed_outdoor_activities(self) -> None:
        advice = generate_weather_advice(
            [
                {
                    "temperature_max_c": 25.0,
                    "temperature_min_c": 18.0,
                    "precipitation_probability_percent": 20,
                    "weather_code": 95,
                }
            ]
        )

        self.assertTrue(
            any(
                "Avoid exposed outdoor activities" in item
                for item in advice["travel_advice"]
            )
        )
        self.assertTrue(
            any(
                "cannot guarantee safety" in item
                for item in advice["travel_advice"]
            )
        )

    def test_fog_recommends_low_visibility_and_early_drive_caution(self) -> None:
        for weather_code in (45, 48):
            with self.subTest(weather_code=weather_code):
                advice = generate_weather_advice(
                    [
                        {
                            "temperature_max_c": 18.0,
                            "temperature_min_c": 10.0,
                            "precipitation_probability_percent": 0,
                            "weather_code": weather_code,
                        }
                    ]
                )

                fog_advice = " ".join(advice["travel_advice"])
                self.assertIn("low visibility", fog_advice)
                self.assertIn("early-morning driving", fog_advice)
                self.assertIn("check local conditions", fog_advice)

    @patch("m3_travel_tools.weather.urlopen", side_effect=TimeoutError("timeout"))
    def test_api_timeout_returns_unavailable_insights(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        result = get_weather_insights(
            "Pune", self.tomorrow.isoformat(), self.tomorrow.isoformat()
        )

        self.assertEqual(result["data_status"], "unavailable")
        self.assertIn("timed out", result["error"])
        self.assertEqual(result["forecast"], [])
        self.assertEqual(mock_urlopen.call_count, 1)

    @patch("m3_travel_tools.weather.urlopen")
    def test_forecast_failure_preserves_successful_destination_coordinates(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        mock_urlopen.side_effect = [
            FakeResponse(geocoding_response()),
            TimeoutError("timeout"),
        ]

        result = get_weather_insights(
            "Pune", self.tomorrow.isoformat(), self.tomorrow.isoformat()
        )

        self.assertEqual(result["data_status"], "unavailable")
        self.assertEqual(
            result["coordinates"],
            {"latitude": 18.5204, "longitude": 73.8567},
        )
        self.assertEqual(result["forecast"], [])

    @patch("m3_travel_tools.weather.urlopen")
    def test_invalid_dates_are_rejected_before_network_request(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        with self.assertRaises(ValueError):
            get_weather_forecast(18.5, 73.8, "not-a-date", "2026-01-02")
        with self.assertRaises(ValueError):
            get_weather_forecast(18.5, 73.8, "2026-01-03", "2026-01-02")

        mock_urlopen.assert_not_called()

    @patch("m3_travel_tools.weather.urlopen")
    def test_dates_outside_forecast_window_are_unavailable(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        outside_window = datetime.now(timezone.utc).date() + timedelta(days=16)

        with self.assertRaises(ForecastUnavailableError):
            get_weather_forecast(
                18.5,
                73.8,
                outside_window.isoformat(),
                outside_window.isoformat(),
            )

        mock_urlopen.assert_not_called()

    @patch("m3_travel_tools.weather.urlopen")
    def test_incomplete_coverage_is_marked_partial_and_json_serializable(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        mock_urlopen.return_value = FakeResponse(
            weather_response([self.tomorrow.isoformat()])
        )

        result = get_weather_forecast(
            18.5,
            73.8,
            self.tomorrow.isoformat(),
            self.day_after.isoformat(),
        )

        self.assertEqual(result["data_status"], "partial")
        self.assertIn("missing one or more requested dates", result["error"])
        json.dumps(result)

    @patch("m3_travel_tools.weather.urlopen")
    def test_invalid_json_is_reported_instead_of_falling_back(
        self, mock_urlopen: unittest.mock.Mock
    ) -> None:
        mock_urlopen.return_value = FakeResponse(b"not-json")

        with self.assertRaises(WeatherAPIError):
            get_coordinates("Pune")


if __name__ == "__main__":
    unittest.main()
