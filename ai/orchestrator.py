from datetime import date

from .ai_engine import (
    recommend_destinations,
    generate_itinerary
)

from .cache import save_cache, load_cache
from .budget_optimizer import optimize_budget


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
            "weather": user_data.get("weather")
        }

        if preferences["budget"] <= 0:
            raise ValueError("Budget must be positive")

        if preferences["days"] <= 0:
            raise ValueError("Duration must be positive")

        start_date = preferences["start_date"]
        end_date = preferences["end_date"]

        if start_date and end_date:
            start = date.fromisoformat(start_date)
            end = date.fromisoformat(end_date)

            if end < start:
                raise ValueError("Invalid travel dates")

            actual_days = (end - start).days + 1

            if actual_days != preferences["days"]:
                raise ValueError(
                    "Travel dates do not match trip duration"
                )

        if destination:
            result = generate_itinerary(
                destination=destination,
                **preferences
            )

            if result["total_cost"] > preferences["budget"]:
                try:
                    result = optimize_budget(
                        result,
                        preferences["budget"]
                    )

                except Exception:
                    result["budget_optimized"] = False
                    result["optimization_warning"] = (
                        "Budget optimization unavailable."
                    )
            else:
                result["budget_optimized"] = False

        else:
            result = recommend_destinations(**preferences)

        result["start_date"] = start_date
        result["end_date"] = end_date
        result["weather_data"] = preferences["weather"]
        result["location_status"] = "unverified"

        result["weather_status"] = (
            "provided" if preferences["weather"]
            else "unavailable"
        )

        response = {
            "status": "success",
            "mode": mode,
            "source": "gemini",
            "data": result
        }

        try:
            save_cache(user_data, response)
        except OSError:
            pass

        return response

    except (KeyError, ValueError, TypeError) as error:
        return {
            "status": "error",
            "mode": mode,
            "message": f"Invalid input or response: {error}",
            "data": None
        }

    except Exception:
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
