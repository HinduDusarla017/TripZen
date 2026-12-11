import json
import math
import urllib.request
import urllib.parse
import time
from functools import lru_cache


@lru_cache(maxsize=256)
def get_coordinates(place):
    query = urllib.parse.urlencode({
        "q": place,
        "format": "json",
        "limit": 1,
        "countrycodes": "in"
    })

    url = (
        "https://nominatim.openstreetmap.org/search?"
        + query
    )

    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "TripZen-Hackathon-Prototype/1.0"
        }
    )

    try:
        time.sleep(1.1)

        with urllib.request.urlopen(
            request, timeout=10
        ) as response:
            data = json.loads(response.read())

        if data:
            return {
                "latitude": float(data[0]["lat"]),
                "longitude": float(data[0]["lon"]),
                "display_name": data[0]["display_name"]
            }

    except Exception:
        pass

    return None


def calculate_distance(point1, point2):
    lat1 = math.radians(point1["latitude"])
    lat2 = math.radians(point2["latitude"])

    dlat = lat2 - lat1
    dlon = math.radians(
        point2["longitude"] - point1["longitude"]
    )

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    return round(
        6371 * 2 * math.asin(
            math.sqrt(min(1, a))
        ), 2
    )


def validate_location(destination, attraction):
    destination_coords = get_coordinates(destination)
    attraction_coords = get_coordinates(attraction)

    if not destination_coords or not attraction_coords:
        return {
            "status": "unverified",
            "message": "Location could not be verified."
        }

    distance = calculate_distance(
        destination_coords,
        attraction_coords
    )

    return {
        "status": (
            "nearby" if distance <= 50
            else "distance_warning"
        ),
        "distance_km": distance,
        "destination_coordinates": destination_coords,
        "attraction_coordinates": attraction_coords,
        "source": "OpenStreetMap"
    }
