"""Estimated ground and air transport comparisons for domestic Indian travel."""

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import TypeAlias

Numeric: TypeAlias = Decimal | int | float

# These are planning assumptions, not current fares or operator quotes.
TRANSPORT_COST_ASSUMPTIONS: dict[str, dict[str, float]] = {
    "train": {
        "cost_inr_per_passenger_km": 1.5,
        "average_speed_kmh": 60.0,
        "additional_duration_hours": 0.5,
    },
    "bus": {
        "cost_inr_per_passenger_km": 2.0,
        "average_speed_kmh": 55.0,
        "additional_duration_hours": 0.5,
    },
    "private_car": {
        "cost_inr_per_vehicle_km": 14.0,
        "average_speed_kmh": 60.0,
        "additional_duration_hours": 0.5,
    },
    "flight": {
        "base_cost_inr_per_one_way_person": 1500.0,
        "cost_inr_per_passenger_km": 5.0,
        "average_speed_kmh": 700.0,
        "additional_duration_hours": 2.5,
    },
}
FLIGHT_MINIMUM_DISTANCE_KM = 400

_CATEGORY_PREFERENCES = {
    "budget": ("train", "bus", "private_car", "flight"),
    "student": ("train", "bus", "private_car", "flight"),
    "solo": ("train", "bus", "flight", "private_car"),
    "family": ("private_car", "train", "bus", "flight"),
    "group": ("private_car", "train", "bus", "flight"),
    "senior": ("train", "private_car", "bus", "flight"),
    "business": ("flight", "train", "private_car", "bus"),
}
_MODE_DETAILS = {
    "train": (
        ["Often economical for longer journeys", "More room to move than a road vehicle"],
        ["Journey time and service depend on the route", "Station access and onward transfers may add time"],
    ),
    "bus": (
        ["Can be a lower-cost road option", "May offer direct point-to-point routes"],
        ["Comfort and journey time vary by operator and route", "Road traffic can cause delays"],
    ),
    "private_car": (
        ["Group vehicle cost is shared among all travellers", "Flexible stops and departure timing"],
        ["Estimated operating cost excludes route-specific tolls and parking", "Travellers share one vehicle and driver fatigue is a consideration"],
    ),
    "flight": (
        ["Can reduce line-haul time on longer journeys", "Included only for longer-distance comparisons"],
        ["Airport access, security, and transfers add time", "Route, fare, and schedule must be verified; estimate is not a ticket quote"],
    ),
}
_MODE_LABELS = {
    "train": "Train",
    "bus": "Bus",
    "private_car": "Private car",
    "flight": "Flight",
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


def _duration(value: Decimal) -> float:
    """Round an estimated duration to one decimal hour."""
    return float(value.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))


def _category_text(traveller_category: str) -> str:
    """Return a normalized category label without rejecting unknown categories."""
    return traveller_category.strip().casefold()


def _suitability(mode: str, category: str, traveller_count: int) -> str:
    """Describe general category suitability without claiming route availability."""
    if category not in _CATEGORY_PREFERENCES:
        return (
            "No category-specific assessment is available; compare cost, "
            "journey length, comfort, and access needs."
        )
    if mode == "private_car":
        if category in {"family", "group"} and traveller_count > 1:
            return "May suit a family or group because the modeled vehicle cost is shared."
        return "May suit travellers who value flexible stops and private space."
    if mode == "flight":
        if category == "business":
            return "May suit time-sensitive travel if a suitable route is available."
        return "May suit longer journeys when the route and fare are confirmed."
    if mode == "train":
        if category == "senior":
            return "May suit travellers preferring a seated journey; confirm station access and assistance."
        return "May suit cost-conscious travellers and groups comfortable with station transfers."
    if category == "senior":
        return "May be practical for shorter journeys; confirm boarding and seating arrangements."
    return "May suit cost-conscious travellers if a suitable route is available."


def recommend_transport(
    origin: str,
    destination: str,
    distance_km: Numeric,
    number_of_travellers: int,
    traveller_category: str,
    total_budget: Numeric,
) -> dict[str, object]:
    """Compare estimated round-trip transport options for caller-provided distance.

    Assumptions use configurable per-passenger kilometre estimates for train
    and bus, per-vehicle kilometre operating cost for a shared private car, and
    a base-plus-distance estimate for flights. Durations are broad one-way
    planning estimates. No route, service, fare, or schedule is verified.
    """
    for name, value in (("origin", origin), ("destination", destination)):
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f"{name} must be a non-empty string")
    if isinstance(number_of_travellers, bool) or not isinstance(
        number_of_travellers, int
    ):
        raise TypeError("number_of_travellers must be an integer")
    if number_of_travellers <= 0:
        raise ValueError("number_of_travellers must be greater than zero")
    if not isinstance(traveller_category, str):
        raise TypeError("traveller_category must be a string")

    distance = _as_decimal(distance_km, "distance_km")
    budget = _as_decimal(total_budget, "total_budget")
    if distance <= 0:
        raise ValueError("distance_km must be greater than zero")
    if budget < 0:
        raise ValueError("total_budget must not be negative")

    category = _category_text(traveller_category)
    modes = ["train", "bus", "private_car"]
    if distance >= Decimal(FLIGHT_MINIMUM_DISTANCE_KM):
        modes.append("flight")

    round_trip_distance = distance * 2
    options: list[dict[str, object]] = []
    for mode in modes:
        assumptions = TRANSPORT_COST_ASSUMPTIONS[mode]
        if mode == "private_car":
            group_cost = (
                round_trip_distance
                * Decimal(str(assumptions["cost_inr_per_vehicle_km"]))
            )
        elif mode == "flight":
            one_way_per_person = (
                Decimal(str(assumptions["base_cost_inr_per_one_way_person"]))
                + distance
                * Decimal(str(assumptions["cost_inr_per_passenger_km"]))
            )
            group_cost = one_way_per_person * 2 * number_of_travellers
        else:
            per_person_cost = (
                round_trip_distance
                * Decimal(str(assumptions["cost_inr_per_passenger_km"]))
            )
            group_cost = per_person_cost * number_of_travellers

        group_cost = _money(group_cost)
        per_person_cost = _money(group_cost / number_of_travellers)
        duration = (
            distance / Decimal(str(assumptions["average_speed_kmh"]))
            + Decimal(str(assumptions["additional_duration_hours"]))
        )
        advantages, limitations = _MODE_DETAILS[mode]
        options.append(
            {
                "transport_mode": _MODE_LABELS[mode],
                "estimated_round_trip_cost_per_person": float(per_person_cost),
                "estimated_round_trip_group_cost": float(group_cost),
                "estimated_one_way_travel_duration_hours": _duration(duration),
                "advantages": list(advantages),
                "limitations": list(limitations),
                "suitability_for_traveller_category": _suitability(
                    mode, category, number_of_travellers
                ),
                "route_availability": "requires_confirmation",
                "within_budget": group_cost <= budget,
            }
        )

    affordable = [
        option for option in options if option["within_budget"] is True
    ]
    preferred_order = _CATEGORY_PREFERENCES.get(category)
    if preferred_order:
        option_by_mode = {
            mode: option for mode, option in zip(modes, options, strict=True)
        }
        recommended = next(
            (option_by_mode[mode] for mode in preferred_order if mode in option_by_mode and option_by_mode[mode]["within_budget"]),
            None,
        )
    else:
        recommended = min(
            affordable,
            key=lambda option: option["estimated_round_trip_group_cost"],
            default=None,
        )

    if recommended is None:
        reason = (
            f"No estimated transport option fits the stated group budget of "
            f"INR {float(_money(budget)):.2f}; no option is recommended."
        )
        budget_status = "no_option_within_budget"
    else:
        recommended_mode = next(
            mode
            for mode, option in zip(modes, options, strict=True)
            if option is recommended
        )
        if recommended_mode == "private_car" and category in {"family", "group"}:
            rationale = "Its modeled vehicle cost is shared across the group and it allows flexible stops."
        elif recommended_mode == "train" and category in {"budget", "student"}:
            rationale = "It has the lowest suitable modeled passenger fare for this category."
        elif recommended_mode == "flight":
            rationale = "It is prioritized for the longer-distance or time-sensitive category."
        elif category not in _CATEGORY_PREFERENCES:
            rationale = "It has the lowest estimated group cost among the options within budget."
        else:
            rationale = (
                f"It is prioritized for the {category} category by the configured "
                "planning preference."
            )
        reason = (
            f"{recommended['transport_mode']} is recommended. {rationale} "
            f"It is estimated within the stated budget. Confirm route availability, "
            "current fares, and schedules before making plans."
        )
        budget_status = "option_within_budget"

    return {
        "origin": origin.strip(),
        "destination": destination.strip(),
        "distance_km": float(distance),
        "number_of_travellers": number_of_travellers,
        "traveller_category": traveller_category,
        "total_budget": float(_money(budget)),
        "currency": "INR",
        "transport_options": options,
        "recommended_option": (
            recommended["transport_mode"] if recommended is not None else None
        ),
        "reason_for_recommendation": reason,
        "budget_status": budget_status,
        "data_status": "estimated",
        "cost_assumptions": {
            "assumptions": TRANSPORT_COST_ASSUMPTIONS,
            "flight_minimum_distance_km": FLIGHT_MINIMUM_DISTANCE_KM,
            "round_trip_costs_include_two_times_caller_provided_one_way_distance": True,
            "private_car_cost_is_per_vehicle_and_shared_across_travellers": True,
            "availability_note": "All routes and services require independent confirmation.",
        },
    }
