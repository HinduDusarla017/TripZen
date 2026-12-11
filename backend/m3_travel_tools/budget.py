"""Budget estimation helpers for travel plans."""

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import TypeAlias

_Numeric: TypeAlias = Decimal | int | float
_CENT = Decimal("0.01")
_ZERO = Decimal("0")
_HUNDRED = Decimal("100")


def _as_decimal(value: _Numeric, name: str) -> Decimal:
    """Convert a supported numeric input to a finite Decimal."""
    if isinstance(value, bool) or not isinstance(value, (Decimal, int, float)):
        raise TypeError(f"{name} must be an int, float, or Decimal")

    try:
        result = Decimal(str(value))
    except (InvalidOperation, ValueError):
        raise ValueError(f"{name} must be a finite number") from None

    if not result.is_finite():
        raise ValueError(f"{name} must be a finite number")
    return result


def _money(amount: Decimal) -> Decimal:
    """Round a currency amount to the nearest paisa."""
    return amount.quantize(_CENT, rounding=ROUND_HALF_UP)


def estimate_budget(
    total_budget: _Numeric,
    number_of_days: int,
    number_of_travellers: int,
    transport_cost: _Numeric,
    accommodation_per_night: _Numeric,
    food_per_person_per_day: _Numeric,
    activities_per_person_per_day: _Numeric,
    contingency_percentage: _Numeric = 10,
) -> dict[str, object]:
    """Estimate a group's trip expenses in INR.

    Transport is treated as the total round-trip group cost. Accommodation is
    charged for ``number_of_days - 1`` nights, while food and activities are
    charged per traveller for every trip day. The returned estimate uses only
    caller-provided costs; it does not fetch or infer live prices.

    Raises:
        TypeError: If an amount is not numeric or a count is not an integer.
        ValueError: If the budget, counts, or costs are outside valid ranges.
    """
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

    amounts = {
        "total_budget": _as_decimal(total_budget, "total_budget"),
        "transport_cost": _as_decimal(transport_cost, "transport_cost"),
        "accommodation_per_night": _as_decimal(
            accommodation_per_night, "accommodation_per_night"
        ),
        "food_per_person_per_day": _as_decimal(
            food_per_person_per_day, "food_per_person_per_day"
        ),
        "activities_per_person_per_day": _as_decimal(
            activities_per_person_per_day, "activities_per_person_per_day"
        ),
        "contingency_percentage": _as_decimal(
            contingency_percentage, "contingency_percentage"
        ),
    }

    if amounts["total_budget"] <= _ZERO:
        raise ValueError("total_budget must be greater than zero")
    for name in (
        "transport_cost",
        "accommodation_per_night",
        "food_per_person_per_day",
        "activities_per_person_per_day",
        "contingency_percentage",
    ):
        if amounts[name] < _ZERO:
            raise ValueError(f"{name} must not be negative")

    budget = _money(amounts["total_budget"])
    if budget <= _ZERO:
        raise ValueError("total_budget must be at least one paisa")
    transport = _money(amounts["transport_cost"])
    accommodation = _money(
        amounts["accommodation_per_night"] * (number_of_days - 1)
    )
    food = _money(
        amounts["food_per_person_per_day"]
        * number_of_travellers
        * number_of_days
    )
    activities = _money(
        amounts["activities_per_person_per_day"]
        * number_of_travellers
        * number_of_days
    )
    contingency = _money(
        (transport + accommodation + food + activities)
        * amounts["contingency_percentage"]
        / _HUNDRED
    )
    total = transport + accommodation + food + activities + contingency
    remaining = budget - total
    utilization = _money(total / budget * _HUNDRED)
    per_person = _money(total / number_of_travellers)
    within_budget = total <= budget

    suggestions: list[str] = []
    if not within_budget:
        categories = [
            (
                "accommodation",
                accommodation,
                "Compare shared rooms, hostels, or stays farther from the city centre.",
            ),
            (
                "transport",
                transport,
                "Compare public transport, shared transfers, and flexible travel dates.",
            ),
            (
                "food",
                food,
                "Plan some meals at local, lower-cost eateries or self-cater where practical.",
            ),
            (
                "activities",
                activities,
                "Prioritize must-do activities and look for free or lower-cost alternatives.",
            ),
        ]
        suggestions = [
            recommendation
            for _, cost, recommendation in sorted(
                categories, key=lambda category: category[1], reverse=True
            )
            if cost > _ZERO
        ]
        suggestions.append(
            "Consider shortening the trip or revising the itinerary; the stated budget has not been changed."
        )

    return {
        "currency": "INR",
        "data_status": "estimated",
        "total_budget": float(budget),
        "transport_expenses": float(transport),
        "accommodation_expenses": float(accommodation),
        "food_expenses": float(food),
        "activity_expenses": float(activities),
        "contingency_expenses": float(contingency),
        "total_estimated_expenses": float(total),
        "remaining_budget": float(remaining),
        "budget_utilization_percentage": float(utilization),
        "per_person_estimated_cost": float(per_person),
        "is_within_budget": within_budget,
        "optimization_suggestions": suggestions,
    }
