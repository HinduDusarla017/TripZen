"""Tests for the unified travel intelligence engine."""

from datetime import date, timedelta
import json
import unittest
from unittest.mock import patch

from m3_travel_tools.travel_insights import generate_travel_insights


class TravelInsightsTests(unittest.TestCase):
    def setUp(self) -> None:
        start = date.today() + timedelta(days=2)
        self.request = {
            "origin": "Pune",
            "destination": "Mumbai",
            "distance_km": 100,
            "start_date": start.isoformat(),
            "end_date": (start + timedelta(days=2)).isoformat(),
            "number_of_days": 3,
            "number_of_travellers": 2,
            "traveller_category": "family",
            "total_budget": 100000,
            "activities_per_person_per_day": 200,
            "accommodation_budget": 25000,
            "dietary_preference": "vegetarian",
            "daily_food_budget_per_person": 900,
            "contingency_percentage": 10,
        }

    @patch("m3_travel_tools.travel_insights.get_weather_insights")
    def test_integrates_tools_and_expense_calculation(
        self, mock_weather: unittest.mock.Mock
    ) -> None:
        mock_weather.return_value = {
            "destination": "Mumbai",
            "coordinates": {"latitude": 19.076, "longitude": 72.8777},
            "forecast": [],
            "travel_advice": [],
            "packing_suggestions": [],
            "data_status": "live",
            "source": "Open-Meteo",
            "fetched_at": "2026-01-01T00:00:00+00:00",
            "error": None,
        }

        result = generate_travel_insights(**self.request)

        self.assertEqual(result["data_status"], "mixed")
        self.assertEqual(result["data_status_by_component"]["weather"], "live")
        self.assertEqual(result["budget_estimate"]["transport_expenses"], 2800.0)
        self.assertEqual(result["budget_estimate"]["accommodation_expenses"], 6000.0)
        self.assertEqual(result["budget_estimate"]["food_expenses"], 4500.0)
        self.assertEqual(result["budget_estimate"]["activity_expenses"], 1200.0)
        self.assertEqual(result["budget_estimate"]["contingency_expenses"], 1450.0)
        self.assertEqual(result["budget_estimate"]["total_estimated_expenses"], 15950.0)
        base_expenses = (
            result["budget_estimate"]["transport_expenses"]
            + result["budget_estimate"]["accommodation_expenses"]
            + result["budget_estimate"]["food_expenses"]
            + result["budget_estimate"]["activity_expenses"]
        )
        self.assertEqual(result["budget_estimate"]["contingency_expenses"], base_expenses * 0.1)
        self.assertEqual(
            result["budget_estimate"]["total_estimated_expenses"],
            base_expenses + result["budget_estimate"]["contingency_expenses"],
        )
        self.assertEqual(
            result["budget_optimization"]["overall_budget_status"], "within_budget"
        )
        self.assertEqual(
            result["budget_optimization"]["selected_options_for_estimate"],
            {
                "transport": "Private car",
                "accommodation": "Homestay",
                "food": "Standard meals",
            },
        )
        self.assertEqual(result["errors"], [])
        json.dumps(result)
        mock_weather.assert_called_once()

    def test_optimizer_selects_lower_cost_combination_without_raising_budget(
        self,
    ) -> None:
        request = {
            **self.request,
            "number_of_days": 2,
            "end_date": self.request["start_date"],
            "total_budget": 7000,
            "accommodation_budget": 4000,
            "daily_food_budget_per_person": 750,
            "activities_per_person_per_day": 0,
            "contingency_percentage": 0,
            "include_weather": False,
        }

        result = generate_travel_insights(**request)

        self.assertEqual(
            result["budget_optimization"]["preference_selection"],
            {
                "transport": "Private car",
                "accommodation": "Homestay",
                "food": "Standard meals",
            },
        )
        self.assertEqual(
            result["budget_optimization"]["selected_options_for_estimate"],
            {"transport": "Train", "accommodation": "Hostel", "food": "Budget meals"},
        )
        self.assertTrue(result["budget_optimization"]["optimization_applied"])
        self.assertEqual(result["budget_estimate"]["total_estimated_expenses"], 3300.0)
        self.assertEqual(result["budget_estimate"]["total_budget"], 7000.0)
        self.assertEqual(result["budget_estimate"]["transport_expenses"], 600.0)
        self.assertEqual(result["budget_estimate"]["accommodation_expenses"], 1300.0)
        self.assertEqual(result["budget_estimate"]["food_expenses"], 1400.0)
        selected = result["budget_optimization"]["selected_options_for_estimate"]
        selected_transport = next(
            option
            for option in result["transport"]["transport_options"]
            if option["transport_mode"] == selected["transport"]
        )
        selected_accommodation = next(
            option
            for option in result["accommodation"]["accommodation_options"]
            if option["accommodation_type"] == selected["accommodation"]
        )
        selected_food = next(
            option
            for option in result["food"]["meal_categories"]
            if option["meal_category"] == selected["food"]
        )
        self.assertEqual(
            result["budget_estimate"]["transport_expenses"],
            selected_transport["estimated_round_trip_group_cost"],
        )
        self.assertEqual(
            result["budget_estimate"]["accommodation_expenses"],
            selected_accommodation["estimated_nightly_group_cost"],
        )
        self.assertEqual(
            result["budget_estimate"]["food_expenses"],
            selected_food["estimated_daily_cost_per_person"]
            * request["number_of_travellers"]
            * request["number_of_days"],
        )
        self.assertEqual(result["weather"]["data_status"], "not_requested")

    def test_missing_distance_is_rejected_not_treated_as_zero(self) -> None:
        with self.assertRaisesRegex(ValueError, "distance_km is required"):
            generate_travel_insights(
                **{**self.request, "distance_km": None, "include_weather": False}
            )

    def test_one_day_trip_has_zero_accommodation_expenses(self) -> None:
        request = {
            **self.request,
            "number_of_days": 1,
            "end_date": self.request["start_date"],
            "accommodation_budget": 0,
            "daily_food_budget_per_person": 1000,
            "activities_per_person_per_day": 100,
            "contingency_percentage": 10,
            "include_weather": False,
        }

        result = generate_travel_insights(**request)

        self.assertEqual(result["budget_estimate"]["accommodation_expenses"], 0.0)
        self.assertEqual(
            result["budget_optimization"]["selected_options_for_estimate"][
                "accommodation"
            ],
            "Not required",
        )
        self.assertEqual(result["budget_estimate"]["total_estimated_expenses"], 4950.0)

    def test_no_feasible_options_are_reported_without_budget_changes(self) -> None:
        request = {
            **self.request,
            "total_budget": 500,
            "accommodation_budget": 1000,
            "daily_food_budget_per_person": 100,
            "activities_per_person_per_day": 500,
            "include_weather": False,
        }

        result = generate_travel_insights(**request)

        self.assertEqual(
            result["budget_optimization"]["status"], "component_budget_unmet"
        )
        self.assertEqual(
            result["budget_optimization"]["overall_budget_status"], "over_budget"
        )
        self.assertFalse(result["budget_estimate"]["is_within_budget"])
        self.assertEqual(result["budget_estimate"]["total_budget"], 500.0)
        self.assertTrue(result["budget_estimate"]["optimization_suggestions"])

    @patch(
        "m3_travel_tools.travel_insights.get_weather_insights",
        side_effect=TimeoutError("weather service timed out"),
    )
    def test_weather_failure_does_not_block_cost_estimates(
        self, mock_weather: unittest.mock.Mock
    ) -> None:
        result = generate_travel_insights(**self.request)

        self.assertEqual(result["weather"]["data_status"], "unavailable")
        self.assertIn("timed out", result["weather"]["error"])
        self.assertEqual(result["budget_estimate"]["total_estimated_expenses"], 15950.0)
        self.assertEqual(result["errors"][0]["component"], "weather")
        mock_weather.assert_called_once()

    @patch("m3_travel_tools.travel_insights.get_weather_insights")
    def test_partial_weather_status_is_preserved(
        self, mock_weather: unittest.mock.Mock
    ) -> None:
        mock_weather.return_value = {
            "destination": "Mumbai",
            "coordinates": None,
            "forecast": [],
            "travel_advice": [],
            "packing_suggestions": [],
            "data_status": "partial",
            "source": "Open-Meteo",
            "fetched_at": "2026-01-01T00:00:00+00:00",
            "error": "Forecast coverage has missing requested dates",
        }

        result = generate_travel_insights(**self.request)

        self.assertEqual(result["data_status"], "mixed")
        self.assertEqual(result["weather"]["data_status"], "partial")
        self.assertEqual(result["data_status_by_component"]["weather"], "partial")
        self.assertEqual(result["errors"][0]["component"], "weather")

    @patch("m3_travel_tools.travel_insights.get_weather_insights")
    def test_offline_mode_skips_weather_and_response_stays_json_serializable(
        self, mock_weather: unittest.mock.Mock
    ) -> None:
        result = generate_travel_insights(
            **{**self.request, "include_weather": False}
        )

        self.assertEqual(result["weather"]["data_status"], "not_requested")
        self.assertEqual(result["data_status"], "estimated")
        self.assertEqual(result["errors"], [])
        mock_weather.assert_not_called()
        json.dumps(result)

    @patch("m3_travel_tools.travel_insights.get_weather_insights")
    def test_invalid_budget_inputs_are_rejected_before_weather_request(
        self, mock_weather: unittest.mock.Mock
    ) -> None:
        with self.assertRaises(ValueError):
            generate_travel_insights(
                **{**self.request, "activities_per_person_per_day": -1}
            )

        mock_weather.assert_not_called()


if __name__ == "__main__":
    unittest.main()
