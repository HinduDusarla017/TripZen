"""Demonstrate the M3 travel engine, fetching weather unless disabled."""

import argparse
from datetime import date, timedelta
import json
from typing import Sequence

from m3_travel_tools.travel_insights import generate_travel_insights


def main(argv: Sequence[str] | None = None) -> None:
    """Print a trip estimate, with optional ``--no-weather`` offline mode."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--no-weather",
        action="store_true",
        help="skip the Open-Meteo request and return weather as not_requested",
    )
    arguments = parser.parse_args(argv)

    trip_start = date.today() + timedelta(days=2)
    trip_end = trip_start + timedelta(days=1)
    result = generate_travel_insights(
        origin="Bengaluru",
        destination="Mysuru",
        distance_km=145,
        start_date=trip_start.isoformat(),
        end_date=trip_end.isoformat(),
        number_of_days=2,
        number_of_travellers=3,
        traveller_category="family",
        total_budget=25000,
        activities_per_person_per_day=300,
        accommodation_budget=8000,
        dietary_preference="vegetarian",
        daily_food_budget_per_person=800,
        include_weather=not arguments.no_weather,
    )
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
