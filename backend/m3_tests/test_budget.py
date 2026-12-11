"""Unit tests for travel budget estimates."""

import json
import unittest

from m3_travel_tools import estimate_budget


class EstimateBudgetTests(unittest.TestCase):
    def test_normal_budget_calculates_group_expenses(self) -> None:
        result = estimate_budget(
            total_budget=20000,
            number_of_days=3,
            number_of_travellers=2,
            transport_cost=4000,
            accommodation_per_night=2000,
            food_per_person_per_day=500,
            activities_per_person_per_day=300,
        )

        self.assertEqual(result["currency"], "INR")
        self.assertEqual(result["data_status"], "estimated")
        self.assertEqual(result["transport_expenses"], 4000.0)
        self.assertEqual(result["accommodation_expenses"], 4000.0)
        self.assertEqual(result["food_expenses"], 3000.0)
        self.assertEqual(result["activity_expenses"], 1800.0)
        self.assertEqual(result["contingency_expenses"], 1280.0)
        self.assertEqual(result["total_estimated_expenses"], 14080.0)
        self.assertEqual(result["remaining_budget"], 5920.0)
        self.assertEqual(result["budget_utilization_percentage"], 70.4)
        self.assertEqual(result["per_person_estimated_cost"], 7040.0)
        self.assertTrue(result["is_within_budget"])
        self.assertEqual(result["optimization_suggestions"], [])
        json.dumps(result)

    def test_over_budget_returns_suggestions_without_changing_budget(self) -> None:
        result = estimate_budget(
            total_budget=1000,
            number_of_days=2,
            number_of_travellers=1,
            transport_cost=600,
            accommodation_per_night=500,
            food_per_person_per_day=300,
            activities_per_person_per_day=200,
            contingency_percentage=0,
        )

        self.assertEqual(result["total_budget"], 1000.0)
        self.assertEqual(result["total_estimated_expenses"], 2100.0)
        self.assertEqual(result["remaining_budget"], -1100.0)
        self.assertFalse(result["is_within_budget"])
        self.assertGreater(len(result["optimization_suggestions"]), 0)

    def test_multiple_travellers_scale_per_person_costs(self) -> None:
        result = estimate_budget(
            total_budget=10000,
            number_of_days=2,
            number_of_travellers=4,
            transport_cost=1000,
            accommodation_per_night=500,
            food_per_person_per_day=100,
            activities_per_person_per_day=50,
            contingency_percentage=0,
        )

        self.assertEqual(result["transport_expenses"], 1000.0)
        self.assertEqual(result["accommodation_expenses"], 500.0)
        self.assertEqual(result["food_expenses"], 800.0)
        self.assertEqual(result["activity_expenses"], 400.0)
        self.assertEqual(result["per_person_estimated_cost"], 675.0)

    def test_one_day_trip_has_no_accommodation_nights(self) -> None:
        result = estimate_budget(
            total_budget=5000,
            number_of_days=1,
            number_of_travellers=2,
            transport_cost=1000,
            accommodation_per_night=2000,
            food_per_person_per_day=300,
            activities_per_person_per_day=100,
            contingency_percentage=0,
        )

        self.assertEqual(result["accommodation_expenses"], 0.0)
        self.assertEqual(result["food_expenses"], 600.0)
        self.assertEqual(result["activity_expenses"], 200.0)

    def test_exact_budget_is_within_budget(self) -> None:
        result = estimate_budget(
            total_budget=2200,
            number_of_days=1,
            number_of_travellers=1,
            transport_cost=1000,
            accommodation_per_night=0,
            food_per_person_per_day=500,
            activities_per_person_per_day=500,
            contingency_percentage=10,
        )

        self.assertEqual(result["total_estimated_expenses"], 2200.0)
        self.assertEqual(result["remaining_budget"], 0.0)
        self.assertEqual(result["budget_utilization_percentage"], 100.0)
        self.assertTrue(result["is_within_budget"])

    def test_rejects_invalid_counts_budget_and_costs(self) -> None:
        valid = {
            "total_budget": 1000,
            "number_of_days": 1,
            "number_of_travellers": 1,
            "transport_cost": 0,
            "accommodation_per_night": 0,
            "food_per_person_per_day": 0,
            "activities_per_person_per_day": 0,
        }
        invalid_values = (
            ({"total_budget": 0}, ValueError),
            ({"total_budget": -1}, ValueError),
            ({"total_budget": 0.004}, ValueError),
            ({"number_of_days": 0}, ValueError),
            ({"number_of_days": 1.5}, TypeError),
            ({"number_of_travellers": 0}, ValueError),
            ({"number_of_travellers": True}, TypeError),
            ({"transport_cost": -1}, ValueError),
            ({"accommodation_per_night": -1}, ValueError),
            ({"food_per_person_per_day": -1}, ValueError),
            ({"activities_per_person_per_day": -1}, ValueError),
            ({"contingency_percentage": -1}, ValueError),
            ({"food_per_person_per_day": float("inf")}, ValueError),
        )

        for overrides, error in invalid_values:
            with self.subTest(overrides=overrides):
                with self.assertRaises(error):
                    estimate_budget(**(valid | overrides))


if __name__ == "__main__":
    unittest.main()
