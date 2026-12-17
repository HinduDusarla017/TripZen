import json
import logging
from datetime import date

from .ai_engine import (
    recommend_destinations,
    generate_itinerary
)

from .cache import save_cache, load_cache
from .budget_optimizer import optimize_budget
from backend.m3_travel_tools.weather import WeatherDataError, get_coordinates

from backend.m3_travel_tools.travel_insights import (
    generate_travel_insights
)

logger = logging.getLogger(__name__)


def _destination_coordinates(
    destination: str,
    insights: dict[str, object] | None,
) -> dict[str, float] | None:
    weather = insights.get("weather") if isinstance(insights, dict) else None
    coordinates = weather.get("coordinates") if isinstance(weather, dict) else None
    if isinstance(coordinates, dict):
        latitude = coordinates.get("latitude")
        longitude = coordinates.get("longitude")
        if (
            isinstance(latitude, (int, float))
            and not isinstance(latitude, bool)
            and isinstance(longitude, (int, float))
            and not isinstance(longitude, bool)
            and -90 <= latitude <= 90
            and -180 <= longitude <= 180
        ):
            return {"latitude": float(latitude), "longitude": float(longitude)}

    try:
        location = get_coordinates(destination)
    except (WeatherDataError, OSError, TypeError, ValueError) as error:
        logger.info(
            "Destination map coordinates unavailable: destination=%s error_type=%s",
            destination,
            type(error).__name__,
        )
        return None

    return {
        "latitude": float(location["latitude"]),
        "longitude": float(location["longitude"]),
    }


def plan_trip(user_data):

    destination = user_data.get("destination")

    mode = (
        "itinerary" if destination
        else "destination_discovery"
    )

    try:
        preferences = {
            "starting_location": user_data["starting_location"],
            "budget": user_data["budget"],
            "days": user_data["days"],
            "interests": user_data["interests"],
            "traveller_category": user_data["traveller_category"],
            "start_date": user_data.get("start_date"),
            "end_date": user_data.get("end_date"),
            "weather": user_data.get("weather"),
            "preferred_destination": user_data.get("preferred_destination"),
            "custom_requirements": user_data.get("custom_requirements"),
            "travel_preferences": user_data.get("travel_preferences"),
        }

        budget = preferences["budget"]
        days = preferences["days"]
        start_date = preferences["start_date"]
        end_date = preferences["end_date"]

        if budget <= 0 or days <= 0:
            raise ValueError(
                "Budget and duration must be positive"
            )

        if start_date and end_date:
            start = date.fromisoformat(start_date)
            end = date.fromisoformat(end_date)

            if (end - start).days + 1 != days:
                raise ValueError(
                    "Travel dates do not match duration"
                )

        insights = None
        integration_warning = None

        if destination:

            required = [
                "distance_km",
                "activities_per_person_per_day",
                "number_of_travellers",
                "start_date",
                "end_date"
            ]

            missing = [
                field for field in required
                if user_data.get(field) is None
            ]

            if not missing:
                try:
                    insights = generate_travel_insights(
                        origin=preferences["starting_location"],
                        destination=destination,
                        distance_km=user_data["distance_km"],
                        start_date=start_date,
                        end_date=end_date,
                        number_of_days=days,
                        number_of_travellers=(
                            user_data["number_of_travellers"]
                        ),
                        traveller_category=(
                            preferences["traveller_category"].lower()
                        ),
                        total_budget=budget,
                        activities_per_person_per_day=(
                            user_data["activities_per_person_per_day"]
                        ),
                        dietary_preference=user_data.get(
                            "dietary_preference", "any"
                        ),
                        accommodation_budget=user_data.get(
                            "accommodation_budget"
                        ),
                        daily_food_budget_per_person=user_data.get(
                            "daily_food_budget_per_person"
                        ),
                        include_weather=user_data.get(
                            "include_weather", True
                        )
                    )

                    preferences["weather"] = insights["weather"]

                except Exception:
                    insights = None
                    integration_warning = (
                        "M3 tools unavailable. Using AI estimates."
                    )

            else:
                integration_warning = (
                    "M3 inputs missing: " + ", ".join(missing)
                )

            itinerary_preferences = preferences.copy()

            if insights:
                itinerary_preferences["interests"] = (
                    str(preferences["interests"])
                    + "\nUse these selected travel options "
                    + "and estimated expenses as planning constraints:\n"
                    + json.dumps({
                        "selected_options": insights[
                            "budget_optimization"
                        ]["selected_options_for_estimate"],
                        "budget_estimate": insights[
                            "budget_estimate"
                        ],
                        "number_of_travellers": user_data[
                            "number_of_travellers"
                        ]
                    })
                )

            result = generate_itinerary(
                destination=destination,
                **itinerary_preferences
            )
            result["destination_coordinates"] = _destination_coordinates(
                destination, insights
            )
            result["map_status"] = (
                "available"
                if result["destination_coordinates"] is not None
                else "unavailable"
            )

            if insights:
                estimate = insights["budget_estimate"]

                result["ai_itinerary_estimated_cost"] = (
                    result["total_cost"]
                )

                result["total_cost"] = (
                    estimate["total_estimated_expenses"]
                )

                result["remaining_budget"] = (
                    estimate["remaining_budget"]
                )

                result["within_budget"] = (
                    estimate["is_within_budget"]
                )

                result["budget_optimized"] = insights[
                    "budget_optimization"
                ]["optimization_applied"]

                result["travel_insights"] = insights
                result["budget_source"] = "M3 estimated costs"
                result["price_status"] = "Estimated"

                result["cost_note"] = (
                    "Final budget uses M3 calculations. "
                    "Individual itinerary day costs are AI estimates."
                )

            else:
                if result["total_cost"] > budget:
                    try:
                        result = optimize_budget(result, budget)
                    except Exception:
                        result["budget_optimized"] = False
                else:
                    result["budget_optimized"] = False

                result["travel_insights"] = None
                result["budget_source"] = "AI estimate"

        else:
            result = recommend_destinations(**preferences)

        result["start_date"] = start_date
        result["end_date"] = end_date
        result["weather_data"] = preferences["weather"]
        result["location_status"] = "unverified"

        if insights:
            result["weather_status"] = insights[
                "weather"
            ]["data_status"]
        else:
            result["weather_status"] = (
                "provided" if preferences["weather"]
                else "unavailable"
            )

        if integration_warning:
            result["integration_warning"] = integration_warning

        response = {
            "status": "success",
            "mode": mode,
            "source": "gemini+m3" if insights else "gemini",
            "data": result
        }

        try:
            save_cache(user_data, response)
        except OSError:
            pass

        return response

    except (KeyError, ValueError, TypeError) as error:
        logger.exception("Trip planning input or response failed: mode=%s", mode)
        return {
            "status": "error",
            "mode": mode,
            "message": f"Invalid input or response: {error}",
            "data": None
        }

    except Exception:
        logger.exception("Trip planning failed unexpectedly: mode=%s", mode)
        try:
            cached = load_cache(user_data)
        except (OSError, ValueError):
            cached = None

        if cached:
            cached["source"] = "cache"
            cached["message"] = (
                "AI unavailable. Showing a previously generated plan."
            )
            return cached

        return {
            "status": "error",
            "mode": mode,
            "message": "AI temporarily unavailable. Please try again.",
            "data": None
        }
