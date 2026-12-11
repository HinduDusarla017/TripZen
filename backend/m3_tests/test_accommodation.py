"""Tests for estimated accommodation recommendations."""

import json
import unittest

from m3_travel_tools.accommodation import recommend_accommodation


class RecommendAccommodationTests(unittest.TestCase):
    def test_nights_and_group_room_or_bed_counts_are_calculated(self) -> None:
        result = recommend_accommodation(
            "Jaipur", 3, 5, "family", accommodation_budget=20000
        )
        options = {
            option["accommodation_type"]: option
            for option in result["accommodation_options"]
        }

        self.assertEqual(result["number_of_nights"], 2)
        self.assertEqual(options["Hostel"]["number_of_rooms_or_beds"], 5)
        self.assertEqual(options["Budget hotel"]["number_of_rooms_or_beds"], 3)
        self.assertEqual(options["Homestay"]["number_of_rooms_or_beds"], 2)
        self.assertEqual(options["Mid-range hotel"]["number_of_rooms_or_beds"], 3)
        self.assertEqual(options["Hostel"]["estimated_nightly_group_cost"], 3250.0)
        self.assertEqual(options["Hostel"]["estimated_total_accommodation_cost"], 6500.0)
        self.assertEqual(result["currency"], "INR")
        json.dumps(result)

    def test_one_day_trip_needs_no_accommodation(self) -> None:
        result = recommend_accommodation("Pune", 1, 2, "solo", accommodation_budget=0)

        self.assertEqual(result["number_of_nights"], 0)
        self.assertIsNone(result["recommended_option"])
        self.assertEqual(result["budget_status"], "no_overnight_stay_needed")
        self.assertTrue(
            all(
                option["estimated_total_accommodation_cost"] == 0.0
                for option in result["accommodation_options"]
            )
        )

    def test_budget_and_category_determine_recommendation(self) -> None:
        result = recommend_accommodation(
            "Delhi", 2, 1, "senior", accommodation_budget=5000
        )

        self.assertEqual(result["recommended_option"], "Mid-range hotel")
        self.assertEqual(result["budget_status"], "option_within_budget")
        self.assertIn(
            "confirm access requirements",
            next(
                option["suitability_for_traveller_category"]
                for option in result["accommodation_options"]
                if option["accommodation_type"] == "Mid-range hotel"
            ),
        )

    def test_no_option_fits_budget_and_availability_is_not_claimed(self) -> None:
        result = recommend_accommodation("Delhi", 4, 2, "family", 100)

        self.assertIsNone(result["recommended_option"])
        self.assertEqual(result["budget_status"], "no_option_within_budget")
        self.assertIn("No modeled accommodation option fits", result["reason_for_recommendation"])
        self.assertTrue(
            all(
                option["availability"] == "not_verified"
                for option in result["accommodation_options"]
            )
        )

    def test_unknown_category_is_graceful_and_invalid_inputs_are_rejected(self) -> None:
        result = recommend_accommodation("Delhi", 2, 1, "wheelchair-user", 5000)
        self.assertTrue(
            all(
                "No category-specific assessment"
                in option["suitability_for_traveller_category"]
                for option in result["accommodation_options"]
            )
        )
        with self.assertRaises(ValueError):
            recommend_accommodation("Delhi", 0, 1, "solo", 5000)
        with self.assertRaises(TypeError):
            recommend_accommodation("Delhi", 2, 1.5, "solo", 5000)
        with self.assertRaises(ValueError):
            recommend_accommodation("Delhi", 2, 1, "solo", -1)


if __name__ == "__main__":
    unittest.main()
