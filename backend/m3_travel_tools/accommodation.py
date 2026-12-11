"""Estimated accommodation comparisons for TripZen travel plans."""

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import TypeAlias

Numeric: TypeAlias = Decimal | int | float

# Planning estimates only; rates do not represent live local prices.
ACCOMMODATION_COST_ASSUMPTIONS: dict[str, dict[str, int | float]] = {
    "hostel": {"inr_per_bed_per_night": 650.0, "travellers_per_unit": 1},
    "budget_hotel": {"inr_per_room_per_night": 1800.0, "travellers_per_unit": 2},
    "homestay": {"inr_per_unit_per_night": 3000.0, "travellers_per_unit": 4},
    "mid_range_hotel": {
        "inr_per_room_per_night": 3800.0,
        "travellers_per_unit": 2,
    },
}
_CATEGORY_PREFERENCES = {
    "budget": ("hostel", "budget_hotel", "homestay", "mid_range_hotel"),
    "student": ("hostel", "budget_hotel", "homestay", "mid_range_hotel"),
    "solo": ("hostel", "budget_hotel", "homestay", "mid_range_hotel"),
    "family": ("homestay", "budget_hotel", "mid_range_hotel", "hostel"),
    "group": ("homestay", "budget_hotel", "mid_range_hotel", "hostel"),
    "senior": ("mid_range_hotel", "budget_hotel", "homestay", "hostel"),
    "business": ("mid_range_hotel", "budget_hotel", "homestay", "hostel"),
}
_ACCOMMODATION_LABELS = {
    "hostel": "Hostel",
    "budget_hotel": "Budget hotel",
    "homestay": "Homestay",
    "mid_range_hotel": "Mid-range hotel",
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


def _category_text(traveller_category: str) -> str:
    return traveller_category.strip().casefold()


def _suitability(accommodation_type: str, category: str) -> str:
    if category not in _CATEGORY_PREFERENCES:
        return (
            "No category-specific assessment is available; compare privacy, "
            "comfort, cost, and access needs."
        )
    if accommodation_type == "hostel":
        return "May suit budget-conscious or solo travellers comfortable with shared facilities."
    if accommodation_type == "homestay":
        return "May suit families or groups seeking shared living space; confirm the actual layout."
    if accommodation_type == "mid_range_hotel":
        if category == "senior":
            return "May suit travellers preferring more private facilities; confirm access requirements directly."
        return "May suit travellers prioritizing private rooms and additional comfort."
    return "May suit travellers seeking a private room at a moderate modeled cost."


def recommend_accommodation(
    destination: str,
    number_of_days: int,
    number_of_travellers: int,
    traveller_category: str,
    accommodation_budget: Numeric,
) -> dict[str, object]:
    """Compare estimated lodging costs for caller-provided dates and group size.

    Costs use fixed planning assumptions per bed, room, or homestay unit. The
    assumed occupancy determines required units; actual room layouts,
    availability, accessibility, and prices must be checked with providers.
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

    budget = _as_decimal(accommodation_budget, "accommodation_budget")
    if budget < 0:
        raise ValueError("accommodation_budget must not be negative")
    nights = number_of_days - 1
    category = _category_text(traveller_category)
    options: list[dict[str, object]] = []

    for accommodation_type, assumptions in ACCOMMODATION_COST_ASSUMPTIONS.items():
        occupancy = int(assumptions["travellers_per_unit"])
        units = (number_of_travellers + occupancy - 1) // occupancy
        if accommodation_type == "hostel":
            nightly_group_cost = (
                Decimal(str(assumptions["inr_per_bed_per_night"]))
                * number_of_travellers
            )
            unit_type = "beds"
        elif accommodation_type == "homestay":
            nightly_group_cost = (
                Decimal(str(assumptions["inr_per_unit_per_night"])) * units
            )
            unit_type = "homestay_units"
        else:
            nightly_group_cost = (
                Decimal(str(assumptions["inr_per_room_per_night"])) * units
            )
            unit_type = "rooms"
        nightly_group_cost = _money(nightly_group_cost)
        total_cost = _money(nightly_group_cost * nights)
        within_budget = total_cost <= budget
        if accommodation_type == "hostel":
            advantages = ["Lowest modeled nightly cost", "One bed is budgeted per traveller"]
            limitations = ["Shared facilities or dormitory arrangements may apply"]
        elif accommodation_type == "homestay":
            advantages = ["A shared group space may suit families or groups"]
            limitations = ["Layout, house rules, and included amenities vary by host"]
        elif accommodation_type == "mid_range_hotel":
            advantages = ["Private-room assumption with a higher comfort tier"]
            limitations = ["Highest modeled nightly cost; room facilities are not verified"]
        else:
            advantages = ["Private-room assumption at a moderate modeled cost"]
            limitations = ["Room occupancy and amenities must be confirmed"]

        options.append(
            {
                "accommodation_type": _ACCOMMODATION_LABELS[accommodation_type],
                "estimated_nightly_group_cost": float(nightly_group_cost),
                "estimated_total_accommodation_cost": float(total_cost),
                "number_of_rooms_or_beds": units,
                "unit_type": unit_type,
                "advantages": advantages,
                "limitations": limitations,
                "suitability_for_traveller_category": _suitability(
                    accommodation_type, category
                ),
                "availability": "not_verified",
                "within_budget": within_budget,
            }
        )

    if nights == 0:
        recommended = None
        budget_status = "no_overnight_stay_needed"
        reason = "A one-day trip has zero overnight stays; no accommodation is needed."
    else:
        affordable = [option for option in options if option["within_budget"] is True]
        preferences = _CATEGORY_PREFERENCES.get(category)
        option_by_type = {
            accommodation_type: option
            for accommodation_type, option in zip(
                ACCOMMODATION_COST_ASSUMPTIONS, options, strict=True
            )
        }
        if preferences:
            recommended = next(
                (
                    option_by_type[accommodation_type]
                    for accommodation_type in preferences
                    if option_by_type[accommodation_type]["within_budget"] is True
                ),
                None,
            )
        else:
            recommended = min(
                affordable,
                key=lambda option: option["estimated_total_accommodation_cost"],
                default=None,
            )
        if recommended is None:
            budget_status = "no_option_within_budget"
            reason = (
                f"No modeled accommodation option fits the stated group budget of "
                f"INR {float(_money(budget)):.2f}; no option is recommended."
            )
        else:
            budget_status = "option_within_budget"
            recommended_type = next(
                accommodation_type
                for accommodation_type, option in zip(
                    ACCOMMODATION_COST_ASSUMPTIONS, options, strict=True
                )
                if option is recommended
            )
            if recommended_type == "homestay":
                rationale = "Its modeled shared living space can suit a family or group."
            elif recommended_type == "hostel":
                rationale = "It provides the lowest modeled nightly cost for budget-oriented stays."
            elif recommended_type == "mid_range_hotel":
                rationale = "It provides a private-room comfort tier within the supplied budget."
            else:
                rationale = "It balances the modeled private-room cost with the traveller-category preference."
            reason = (
                f"{recommended['accommodation_type']} is recommended. "
                f"{rationale} Confirm current rates, room layout, and availability."
            )

    return {
        "destination": destination.strip(),
        "number_of_days": number_of_days,
        "number_of_nights": nights,
        "number_of_travellers": number_of_travellers,
        "traveller_category": traveller_category,
        "accommodation_budget": float(_money(budget)),
        "currency": "INR",
        "accommodation_options": options,
        "recommended_option": (
            recommended["accommodation_type"] if recommended is not None else None
        ),
        "reason_for_recommendation": reason,
        "budget_status": budget_status,
        "data_status": "estimated",
        "cost_assumptions": {
            "assumptions": ACCOMMODATION_COST_ASSUMPTIONS,
            "nights_are_number_of_days_minus_one": True,
            "hostel_beds_per_traveller": True,
            "hotel_room_sharing_assumed_at_two_travellers_per_room": True,
            "homestay_occupancy_assumed_at_four_travellers_per_unit": True,
            "comfort_preference_basis": (
                "Inferred from traveller_category; individual comfort preferences "
                "are not collected."
            ),
            "availability_accessibility_and_live_prices_are_not_verified": True,
        },
    }
