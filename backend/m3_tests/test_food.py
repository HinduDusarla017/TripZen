"""Tests for estimated food recommendations."""

import json
import unittest

from m3_travel_tools.food import recommend_food


class RecommendFoodTests(unittest.TestCase):
    def test_meal_tiers_scale_by_days_and_group_size(self) -> None:
        result = recommend_food(
            "Mysuru",
            number_of_days=2,
            number_of_travellers=2,
            traveller_category="family",
            dietary_preference="vegetarian",
            daily_food_budget_per_person=900,
        )

        self.assertEqual(
            [item["estimated_total_group_cost"] for item in result["meal_categories"]],
            [1400.0, 3000.0, 6400.0],
        )
        self.assertEqual(result["recommended_meal_category"], "Standard meals")
        self.assertEqual(result["estimated_daily_food_cost_per_person"], 750.0)
        self.assertEqual(result["estimated_total_group_food_cost"], 3000.0)
        self.assertIn("vegetarian", result["dietary_considerations"][0])
        self.assertEqual(result["currency"], "INR")
        self.assertEqual(result["data_status"], "estimated")
        json.dumps(result)

    def test_vegan_and_allergy_considerations_are_explicit(self) -> None:
        vegan = recommend_food("Goa", 1, 1, "solo", dietary_preference="vegan")
        allergy = recommend_food(
            "Goa", 1, 1, "solo", dietary_preference="peanut allergy"
        )

        self.assertIn("vegan", vegan["dietary_considerations"][0])
        self.assertIn("confirm ingredients", allergy["dietary_considerations"][0])
        self.assertIn("cross-contact", allergy["dietary_considerations"][0])

    def test_no_meal_tier_is_selected_above_the_supplied_budget(self) -> None:
        result = recommend_food(
            "Delhi", 2, 2, "budget", daily_food_budget_per_person=300
        )

        self.assertIsNone(result["recommended_meal_category"])
        self.assertIsNone(result["estimated_daily_food_cost_per_person"])
        self.assertIsNone(result["estimated_total_group_food_cost"])
        self.assertEqual(result["budget_status"], "no_option_within_budget")
        self.assertIn("No modeled meal category fits", result["budget_message"])

    def test_unknown_traveller_category_uses_general_default(self) -> None:
        result = recommend_food("Delhi", 1, 1, "custom-category")

        self.assertEqual(result["recommended_meal_category"], "Standard meals")
        self.assertTrue(
            any(
                "No category-specific food plan" in item
                for item in result["practical_food_recommendations"]
            )
        )

    def test_invalid_inputs_are_rejected(self) -> None:
        with self.assertRaises(ValueError):
            recommend_food("Delhi", 0, 1, "solo")
        with self.assertRaises(TypeError):
            recommend_food("Delhi", 2, True, "solo")
        with self.assertRaises(ValueError):
            recommend_food("Delhi", 2, 1, "solo", daily_food_budget_per_person=-1)
        with self.assertRaises(ValueError):
            recommend_food("Delhi", 2, 1, "solo", dietary_preference=" ")


if __name__ == "__main__":
    unittest.main()
