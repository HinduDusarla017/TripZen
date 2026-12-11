"""Unified deterministic travel estimates with optional live weather insights."""

from itertools import product
from decimal import Decimal
from typing import TypeAlias

from .accommodation import recommend_accommodation
from .budget import estimate_budget
from .food import recommend_food
from .transport import recommend_transport
from .weather import SOURCE as WEATHER_SOURCE
from .weather import WeatherDataError, get_weather_insights

Numeric: TypeAlias = Decimal | int | float


def _read_options(result: dict[str, object], key: str) -> list[dict[str, object]]:
    """Validate and extract an option list returned by a recommendation tool."""
    options = result.get(key)
    if not isinstance(options, list) or not all(
        isinstance(option, dict) for option in options
    ):
        raise RuntimeError(f"Recommendation tool returned an invalid {key!r} list")
    return options


def _read_cost(option: dict[str, object], key: str) -> float:
    """Read a finite numeric cost from a recommendation option."""
    value = option.get(key)
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise RuntimeError(f"Recommendation option has an invalid {key!r}")
    return float(value)


def _estimate_selection(
    total_budget: Numeric,
    number_of_days: int,
    number_of_travellers: int,
    activities_per_person_per_day: Numeric,
    contingency_percentage: Numeric,
    transport: dict[str, object],
    accommodation: dict[str, object],
    food: dict[str, object],
) -> dict[str, object]:
    """Calculate one complete component combination using the budget tool."""
    return estimate_budget(
        total_budget=total_budget,
        number_of_days=number_of_days,
        number_of_travellers=number_of_travellers,
        transport_cost=_read_cost(
            transport, "estimated_round_trip_group_cost"
        ),
        accommodation_per_night=_read_cost(
            accommodation, "estimated_nightly_group_cost"
        ),
        food_per_person_per_day=_read_cost(
            food, "estimated_daily_cost_per_person"
        ),
        activities_per_person_per_day=activities_per_person_per_day,
        contingency_percentage=contingency_percentage,
    )


def _least_cost(
    options: list[dict[str, object]], cost_key: str
) -> dict[str, object]:
    """Return the least costly option, preserving source ordering on ties."""
    if not options:
        raise RuntimeError("Recommendation tool returned no usable options")
    return min(options, key=lambda option: _read_cost(option, cost_key))


def _named_choice(
    options: list[dict[str, object]], name_key: str, selected_name: object
) -> dict[str, object] | None:
    """Find an option selected by a recommendation module."""
    if not isinstance(selected_name, str):
        return None
    return next(
        (option for option in options if option.get(name_key) == selected_name),
        None,
    )


def _weather_unavailable(destination: str, error: str) -> dict[str, object]:
    """Return an explicit unavailable weather result without inventing data."""
    return {
        "destination": destination,
        "coordinates": None,
        "forecast": [],
        "travel_advice": [],
        "packing_suggestions": [],
        "data_status": "unavailable",
        "source": WEATHER_SOURCE,
        "fetched_at": None,
        "error": error,
    }


def _get_weather(
    destination: str,
    start_date: str,
    end_date: str,
    include_weather: bool,
) -> dict[str, object]:
    """Fetch weather independently so forecast outages do not block trip estimates."""
    if not include_weather:
        return {
            "destination": destination,
            "coordinates": None,
            "forecast": [],
            "travel_advice": [],
            "packing_suggestions": [],
            "data_status": "not_requested",
            "source": WEATHER_SOURCE,
            "fetched_at": None,
            "error": None,
        }

    try:
        result = get_weather_insights(destination, start_date, end_date)
    except (WeatherDataError, OSError, TypeError, ValueError) as exc:
        return _weather_unavailable(destination, str(exc))

    if not isinstance(result, dict):
        return _weather_unavailable(
            destination, "Weather tool returned an invalid response."
        )
    if result.get("data_status") not in ("live", "partial", "unavailable"):
        return _weather_unavailable(
            destination, "Weather tool returned an unsupported data status."
        )
    return result


def generate_travel_insights(
    origin: str,
    destination: str,
    distance_km: Numeric,
    start_date: str,
    end_date: str,
    number_of_days: int,
    number_of_travellers: int,
    traveller_category: str,
    total_budget: Numeric,
    activities_per_person_per_day: Numeric,
    accommodation_budget: Numeric | None = None,
    dietary_preference: str = "any",
    daily_food_budget_per_person: Numeric | None = None,
    contingency_percentage: Numeric = 10,
    include_weather: bool = True,
) -> dict[str, object]:
    """Combine the five TripZen tools into an orchestrator-ready response.

    The caller provides the route distance, trip dates, activity cost, and
    overall budget. Transport, lodging, and food tools produce deterministic
    estimates. The budget optimizer first retains the tools' preferred options
    when that combination fits; otherwise it selects the least-cost modeled
    combination satisfying the supplied limits. When no combination fits, it
    reports the least-cost estimate and leaves the user's budget unchanged.

    ``accommodation_budget`` is an optional group lodging cap; when omitted it
    defaults to ``total_budget`` (it is not added to the overall budget).
    ``daily_food_budget_per_person`` is passed through as a strict daily cap.
    Weather errors are returned under ``weather`` and do not prevent cost
    calculations. Set ``include_weather=False`` to run without network access.
    """
    if not isinstance(start_date, str) or not start_date.strip():
        raise ValueError("start_date must be a non-empty string")
    if not isinstance(end_date, str) or not end_date.strip():
        raise ValueError("end_date must be a non-empty string")
    if not isinstance(include_weather, bool):
        raise TypeError("include_weather must be a boolean")
    if distance_km is None:
        raise ValueError(
            "distance_km is required; unknown transport costs cannot be treated as zero"
        )

    lodging_budget = total_budget if accommodation_budget is None else accommodation_budget

    # Validate the shared trip/budget inputs before making any network request.
    estimate_budget(
        total_budget=total_budget,
        number_of_days=number_of_days,
        number_of_travellers=number_of_travellers,
        transport_cost=0,
        accommodation_per_night=0,
        food_per_person_per_day=0,
        activities_per_person_per_day=activities_per_person_per_day,
        contingency_percentage=contingency_percentage,
    )

    transport_result = recommend_transport(
        origin=origin,
        destination=destination,
        distance_km=distance_km,
        number_of_travellers=number_of_travellers,
        traveller_category=traveller_category,
        total_budget=total_budget,
    )
    accommodation_result = recommend_accommodation(
        destination=destination,
        number_of_days=number_of_days,
        number_of_travellers=number_of_travellers,
        traveller_category=traveller_category,
        accommodation_budget=lodging_budget,
    )
    food_result = recommend_food(
        destination=destination,
        number_of_days=number_of_days,
        number_of_travellers=number_of_travellers,
        traveller_category=traveller_category,
        dietary_preference=dietary_preference,
        daily_food_budget_per_person=daily_food_budget_per_person,
    )

    transport_options = _read_options(transport_result, "transport_options")
    accommodation_options = _read_options(
        accommodation_result, "accommodation_options"
    )
    food_options = _read_options(food_result, "meal_categories")

    transport_choices = [
        option for option in transport_options if option.get("within_budget") is True
    ]
    transport_cap_met = bool(transport_choices)
    if not transport_choices:
        transport_choices = [
            _least_cost(transport_options, "estimated_round_trip_group_cost")
        ]

    if accommodation_result.get("number_of_nights") == 0:
        accommodation_choices = [
            {
                "accommodation_type": "Not required",
                "estimated_nightly_group_cost": 0.0,
                "estimated_total_accommodation_cost": 0.0,
            }
        ]
        accommodation_cap_met = True
    else:
        accommodation_choices = [
            option
            for option in accommodation_options
            if option.get("within_budget") is True
        ]
        accommodation_cap_met = bool(accommodation_choices)
        if not accommodation_choices:
            accommodation_choices = [
                _least_cost(
                    accommodation_options, "estimated_total_accommodation_cost"
                )
            ]

    daily_food_budget_provided = daily_food_budget_per_person is not None
    if daily_food_budget_provided:
        food_choices = [
            option
            for option in food_options
            if option.get("within_daily_budget") is True
        ]
    else:
        food_choices = food_options
    food_cap_met = bool(food_choices)
    if not food_choices:
        food_choices = [_least_cost(food_options, "estimated_total_group_cost")]

    preferred_transport = _named_choice(
        transport_choices,
        "transport_mode",
        transport_result.get("recommended_option"),
    ) or _least_cost(transport_choices, "estimated_round_trip_group_cost")
    preferred_accommodation = _named_choice(
        accommodation_choices,
        "accommodation_type",
        accommodation_result.get("recommended_option"),
    ) or _least_cost(
        accommodation_choices, "estimated_total_accommodation_cost"
    )
    preferred_food = _named_choice(
        food_choices,
        "meal_category",
        food_result.get("recommended_meal_category"),
    ) or _least_cost(food_choices, "estimated_total_group_cost")

    preference_estimate = _estimate_selection(
        total_budget,
        number_of_days,
        number_of_travellers,
        activities_per_person_per_day,
        contingency_percentage,
        preferred_transport,
        preferred_accommodation,
        preferred_food,
    )
    component_budget_fit = {
        "transport": transport_cap_met,
        "accommodation": accommodation_cap_met,
        "food": food_cap_met,
    }
    all_component_caps_met = all(component_budget_fit.values())

    viable_combinations: list[
        tuple[
            float,
            dict[str, object],
            dict[str, object],
            dict[str, object],
            dict[str, object],
        ]
    ] = []
    cheapest_combination: tuple[
        float,
        dict[str, object],
        dict[str, object],
        dict[str, object],
        dict[str, object],
    ] | None = None

    for selected_transport, selected_accommodation, selected_food in product(
        transport_choices, accommodation_choices, food_choices
    ):
        candidate_estimate = _estimate_selection(
            total_budget,
            number_of_days,
            number_of_travellers,
            activities_per_person_per_day,
            contingency_percentage,
            selected_transport,
            selected_accommodation,
            selected_food,
        )
        candidate = (
            _read_cost(candidate_estimate, "total_estimated_expenses"),
            selected_transport,
            selected_accommodation,
            selected_food,
            candidate_estimate,
        )
        if cheapest_combination is None or candidate[0] < cheapest_combination[0]:
            cheapest_combination = candidate
        if candidate_estimate.get("is_within_budget") is True:
            viable_combinations.append(candidate)

    if preference_estimate.get("is_within_budget") is True and all_component_caps_met:
        selected_transport = preferred_transport
        selected_accommodation = preferred_accommodation
        selected_food = preferred_food
        budget_estimate = preference_estimate
    elif viable_combinations and all_component_caps_met:
        (
            _,
            selected_transport,
            selected_accommodation,
            selected_food,
            budget_estimate,
        ) = min(viable_combinations, key=lambda combination: combination[0])
    else:
        if cheapest_combination is None:
            raise RuntimeError("No component combination could be evaluated")
        (
            _,
            selected_transport,
            selected_accommodation,
            selected_food,
            budget_estimate,
        ) = cheapest_combination

    preferred_names = {
        "transport": preferred_transport.get("transport_mode"),
        "accommodation": preferred_accommodation.get("accommodation_type"),
        "food": preferred_food.get("meal_category"),
    }
    selected_names = {
        "transport": selected_transport.get("transport_mode"),
        "accommodation": selected_accommodation.get("accommodation_type"),
        "food": selected_food.get("meal_category"),
    }
    optimization_applied = selected_names != preferred_names
    overall_budget_met = budget_estimate.get("is_within_budget") is True
    if not all_component_caps_met:
        optimization_status = "component_budget_unmet"
        optimization_reason = (
            "At least one component has no modeled option within its own supplied "
            "limit; the least-cost estimate is shown for transparency."
        )
    elif overall_budget_met and optimization_applied:
        optimization_status = "optimized_within_budget"
        optimization_reason = (
            "The category-preferred combination exceeded the overall budget; a "
            "lower-cost modeled combination was selected without changing the budget."
        )
    elif overall_budget_met:
        optimization_status = "within_budget"
        optimization_reason = (
            "The category-preferred combination fits the overall and component budgets."
        )
    else:
        optimization_status = "over_budget"
        optimization_reason = (
            "No modeled combination fits the overall budget; the least-cost "
            "estimate is shown and the stated budget is unchanged."
        )

    weather_result = _get_weather(
        destination, start_date, end_date, include_weather
    )
    weather_status = weather_result["data_status"]
    errors: list[dict[str, str]] = []
    weather_error = weather_result.get("error")
    if isinstance(weather_error, str) and weather_error:
        errors.append({"component": "weather", "message": weather_error})

    data_status = (
        "mixed" if weather_status in {"live", "partial"} else "estimated"
    )
    return {
        "origin": origin,
        "destination": destination,
        "trip_details": {
            "distance_km": float(distance_km),
            "start_date": start_date,
            "end_date": end_date,
            "number_of_days": number_of_days,
            "number_of_travellers": number_of_travellers,
            "traveller_category": traveller_category,
            "dietary_preference": dietary_preference,
        },
        "currency": "INR",
        "data_status": data_status,
        "data_status_by_component": {
            "transport": "estimated",
            "accommodation": "estimated",
            "food": "estimated",
            "budget": "estimated",
            "weather": weather_status,
        },
        "transport": transport_result,
        "accommodation": accommodation_result,
        "food": food_result,
        "budget_estimate": budget_estimate,
        "budget_optimization": {
            "overall_budget_status": (
                "within_budget" if overall_budget_met else "over_budget"
            ),
            "status": optimization_status,
            "component_budget_fit": component_budget_fit,
            "optimization_applied": optimization_applied,
            "preference_selection": preferred_names,
            "selected_options_for_estimate": selected_names,
            "reason": optimization_reason,
        },
        "weather": weather_result,
        "errors": errors,
        "sources": {
            "weather": WEATHER_SOURCE,
            "costs": "deterministic module assumptions and caller-provided estimates",
        },
    }
