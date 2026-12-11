"""Tests for estimated transportation recommendations."""

import json
import unittest

from m3_travel_tools.transport import recommend_transport


class RecommendTransportTests(unittest.TestCase):
    def test_shared_car_cost_is_group_cost_divided_by_travellers(self) -> None:
        result = recommend_transport(
            origin="Pune",
            destination="Mumbai",
            distance_km=100,
            number_of_travellers=2,
            traveller_category="family",
            total_budget=10000,
        )
        car = next(
            option
            for option in result["transport_options"]
            if option["transport_mode"] == "Private car"
        )

        self.assertEqual(car["estimated_round_trip_group_cost"], 2800.0)
        self.assertEqual(car["estimated_round_trip_cost_per_person"], 1400.0)
        self.assertTrue(car["route_availability"] == "requires_confirmation")
        self.assertEqual(result["currency"], "INR")
        json.dumps(result)

    def test_flight_only_appears_for_longer_distance_and_all_modes_require_confirmation(
        self,
    ) -> None:
        short_trip = recommend_transport("A", "B", 100, 1, "solo", 10000)
        long_trip = recommend_transport("A", "B", 500, 1, "solo", 10000)

        self.assertNotIn(
            "Flight",
            [option["transport_mode"] for option in short_trip["transport_options"]],
        )
        self.assertIn(
            "Flight",
            [option["transport_mode"] for option in long_trip["transport_options"]],
        )
        self.assertTrue(
            all(
                option["route_availability"] == "requires_confirmation"
                for option in long_trip["transport_options"]
            )
        )

    def test_recommendation_respects_budget_and_category(self) -> None:
        result = recommend_transport("A", "B", 500, 2, "budget", 5000)

        self.assertEqual(result["recommended_option"], "Train")
        self.assertEqual(result["budget_status"], "option_within_budget")
        self.assertEqual(result["data_status"], "estimated")

    def test_no_option_is_recommended_when_budget_is_too_low(self) -> None:
        result = recommend_transport("A", "B", 100, 1, "budget", 0)

        self.assertIsNone(result["recommended_option"])
        self.assertEqual(result["budget_status"], "no_option_within_budget")
        self.assertIn("No estimated transport option fits", result["reason_for_recommendation"])

    def test_unknown_traveller_category_is_supported_gracefully(self) -> None:
        result = recommend_transport("A", "B", 100, 1, "custom-group", 10000)

        self.assertIsNotNone(result["recommended_option"])
        self.assertTrue(
            all(
                "No category-specific assessment" in option[
                    "suitability_for_traveller_category"
                ]
                for option in result["transport_options"]
            )
        )

    def test_rejects_invalid_numeric_inputs(self) -> None:
        invalid_calls = (
            (("A", "B", -1, 1, "solo", 10000), ValueError),
            (("A", "B", float("nan"), 1, "solo", 10000), ValueError),
            (("A", "B", 100, 0, "solo", 10000), ValueError),
            (("A", "B", 100, True, "solo", 10000), TypeError),
            (("A", "B", 100, 1, "solo", -1), ValueError),
            (("A", "B", 100, 1, "solo", float("inf")), ValueError),
        )
        for arguments, error in invalid_calls:
            with self.subTest(arguments=arguments):
                with self.assertRaises(error):
                    recommend_transport(*arguments)


if __name__ == "__main__":
    unittest.main()
