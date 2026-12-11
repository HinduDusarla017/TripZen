"""Estimated food planning guidance for TripZen trips."""

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import TypeAlias

Numeric: TypeAlias = Decimal | int | float

# INR per person per day, modeled as three meals. These are planning estimates,
# not live restaurant prices, menus, or destination-specific quotes.
FOOD_COST_ASSUMPTIONS: dict[str, float] = {
    "budget": 350.0,
    "standard": 750.0,
    "premium": 1600.0,
}
_MEAL_LABELS = {
    "budget": "Budget meals",
    "standard": "Standard meals",
    "premium": "Premium meals",
}
_TRAVELLER_DEFAULTS = {
    "budget": "budget",
    "student": "budget",
    "solo": "standard",
    "family": "standard",
    "group": "standard",
    "senior": "standard",
    "business": "premium",
}


def _as_decimal(value: Numeric, name: str) -> Decimal:
    """Convert supported numeric input to a finite Decimal."""
    if isinstance(value, bool) or not isinstance(value, (Decimal, int, float)):
        raise TypeError(f"{name} must be an int, float, or Decimal")
    try:
        result = Decimal(str(value))
    except (InvalidOperation, ValueError):
        raise ValueError(f"{name} must be finite") from None
    if not result.is_finite():
        raise ValueError(f"{name} must be finite")
    return result


def _money(value: Decimal) -> Decimal:
    """Round an INR amount to paise."""
    return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _normalized(value: str) -> str:
    return value.strip().casefold()


def _dietary_considerations(preference: str) -> list[str]:
    normalized = _normalized(preference)
    if any(token in normalized for token in ("allerg", "allergic", "intoleran")):
        return [
            "Tell the food provider about the allergy or intolerance and confirm "
            "ingredients and cross-contact controls directly before ordering."
        ]
    if normalized == "vegetarian":
        return [
            "Request vegetarian preparation and confirm ingredients, cooking fats, "
            "and shared preparation practices with the provider."
        ]
    if normalized == "vegan":
        return [
            "Confirm that ingredients, cooking fats, and preparation methods meet "
            "the vegan preference with the provider."
        ]
    if normalized == "any":
        return ["No specific dietary preference was supplied; verify meal contents when ordering."]
    return [
        f"Communicate the {preference.strip()} preference clearly and confirm "
        "ingredients and preparation with the provider."
    ]


def recommend_food(
    destination: str,
    number_of_days: int,
    number_of_travellers: int,
    traveller_category: str,
    dietary_preference: str = "any",
    daily_food_budget_per_person: Numeric | None = None,
) -> dict[str, object]:
    """Compare estimated meal tiers and suggest practical food-planning steps.

    Meal cost assumptions cover three meals per person per day and scale by
    travellers and days. The supplied optional budget is treated as a strict
    daily per-person limit; if no modeled tier fits, no meal tier is selected.
    """
    if not isinstance(destination, str) or not destination.strip():
        raise ValueError("destination must be a non-empty string")
    if isinstance(number_of_days, bool) or not isinstance(number_of_days, int):
        raise TypeError("number_of_days must be an integer")
    if isinstance(number_of_travellers, bool) or not isinstance(
        number_of_travellers, int
    ):
        raise TypeError("number_of_travellers must be an integer")
    if number_of_days <= 0:
        raise ValueError("number_of_days must be greater than zero")
    if number_of_travellers <= 0:
        raise ValueError("number_of_travellers must be greater than zero")
    if not isinstance(traveller_category, str):
        raise TypeError("traveller_category must be a string")
    if not isinstance(dietary_preference, str) or not dietary_preference.strip():
        raise ValueError("dietary_preference must be a non-empty string")

    daily_budget: Decimal | None = None
    if daily_food_budget_per_person is not None:
        daily_budget = _as_decimal(
            daily_food_budget_per_person, "daily_food_budget_per_person"
        )
        if daily_budget < 0:
            raise ValueError("daily_food_budget_per_person must not be negative")

    options: list[dict[str, object]] = []
    for category, daily_cost_assumption in FOOD_COST_ASSUMPTIONS.items():
        daily_cost = Decimal(str(daily_cost_assumption))
        total_cost = _money(daily_cost * number_of_days * number_of_travellers)
        options.append(
            {
                "meal_category": _MEAL_LABELS[category],
                "estimated_daily_cost_per_person": float(_money(daily_cost)),
                "estimated_total_group_cost": float(total_cost),
                "within_daily_budget": (
                    None if daily_budget is None else daily_cost <= daily_budget
                ),
            }
        )

    traveller_type = _normalized(traveller_category)
    if daily_budget is not None:
        fitting_categories = [
            category
            for category, amount in FOOD_COST_ASSUMPTIONS.items()
            if Decimal(str(amount)) <= daily_budget
        ]
        selected_category = fitting_categories[-1] if fitting_categories else None
        budget_status = (
            "option_within_budget" if selected_category else "no_option_within_budget"
        )
    else:
        selected_category = _TRAVELLER_DEFAULTS.get(traveller_type, "standard")
        budget_status = "budget_not_provided"

    if selected_category is None:
        selected_daily_cost = None
        selected_total_cost = None
        lowest_cost = min(FOOD_COST_ASSUMPTIONS.values())
        budget_saving_suggestions = [
            "No modeled meal category fits the stated daily limit; keep that limit "
            "unchanged and compare local meal options before planning purchases.",
            "Consider self-catering where practical or choosing fewer paid meals, "
            "while checking that the resulting plan meets dietary needs.",
        ]
        budget_message = (
            f"No modeled meal category fits the daily per-person budget of "
            f"INR {float(_money(daily_budget)):.2f}; the lowest modeled estimate "
            f"is INR {lowest_cost:.2f} per person per day."
        )
    else:
        selected_daily = Decimal(str(FOOD_COST_ASSUMPTIONS[selected_category]))
        selected_daily_cost = float(_money(selected_daily))
        selected_total_cost = float(
            _money(selected_daily * number_of_days * number_of_travellers)
        )
        if daily_budget is None:
            budget_message = (
                "No daily food budget was supplied; the meal tier is a planning "
                "default, not a quoted or live price."
            )
        else:
            budget_message = (
                f"{_MEAL_LABELS[selected_category]} is the highest modeled meal "
                "tier within the supplied daily per-person limit."
            )
        budget_saving_suggestions = [
            "Compare simple local eateries and daily meal options before ordering.",
            "Choose seasonal or set meals when available, and confirm the price "
            "and ingredients before purchase.",
        ]
        if selected_category != "budget":
            budget_saving_suggestions.append(
                "A lower modeled meal tier can reduce the estimate if it suits "
                "the traveller group's preferences."
            )

    practical_recommendations = [
        "Check current prices, opening times, and meal availability locally; no "
        "restaurant or menu is verified by this estimate.",
        "Carry drinking water and plan meals around travel times and dietary needs.",
    ]
    if traveller_type not in _TRAVELLER_DEFAULTS:
        practical_recommendations.append(
            "No category-specific food plan is configured; review meal choices "
            "against the group's comfort and schedule."
        )

    return {
        "destination": destination.strip(),
        "number_of_days": number_of_days,
        "number_of_travellers": number_of_travellers,
        "traveller_category": traveller_category,
        "dietary_preference": dietary_preference.strip(),
        "daily_food_budget_per_person": (
            None if daily_budget is None else float(_money(daily_budget))
        ),
        "currency": "INR",
        "meal_categories": options,
        "recommended_meal_category": (
            None if selected_category is None else _MEAL_LABELS[selected_category]
        ),
        "estimated_daily_food_cost_per_person": selected_daily_cost,
        "estimated_total_group_food_cost": selected_total_cost,
        "practical_food_recommendations": practical_recommendations,
        "budget_saving_suggestions": budget_saving_suggestions,
        "dietary_considerations": _dietary_considerations(dietary_preference),
        "budget_status": budget_status,
        "budget_message": budget_message,
        "data_status": "estimated",
        "cost_assumptions": {
            "estimated_inr_per_person_per_day_for_three_meals": FOOD_COST_ASSUMPTIONS,
            "estimates_are_not_live_destination_specific_prices": True,
        },
    }
