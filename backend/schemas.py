"""Validated request schemas for the TripZen API."""

import math
import re
from datetime import date
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


_TRAVELLER_CATEGORIES = {
    "solo": "solo",
    "student": "student",
    "students": "student",
    "family": "family",
    "families": "family",
    "group": "group",
    "senior": "senior",
    "senior traveller": "senior",
    "senior travellers": "senior",
    "senior traveler": "senior",
    "senior travelers": "senior",
    "business": "business",
    "budget": "budget",
}


def _positive_number(value: Any, field_name: str, *, allow_zero: bool = False) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{field_name} must be a number")
    if not math.isfinite(value):
        raise ValueError(f"{field_name} must be finite")
    if value < 0 or (value == 0 and not allow_zero):
        qualifier = "non-negative" if allow_zero else "greater than zero"
        raise ValueError(f"{field_name} must be {qualifier}")
    return float(value)


class TripRequest(BaseModel):
    """Fields shared by destination discovery and itinerary generation."""

    model_config = ConfigDict(extra="forbid")

    starting_location: str
    budget: float = Field(description="Total group budget in INR; must be positive.")
    start_date: date
    end_date: date
    days: int | None = Field(
        default=None,
        gt=0,
        strict=True,
        description="Optional inclusive trip duration; must match the travel dates.",
    )
    interests: list[str]
    traveller_category: str
    number_of_travellers: int = Field(strict=True, gt=0)

    @field_validator("starting_location")
    @classmethod
    def normalize_starting_location(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("starting_location must not be empty")
        return normalized

    @field_validator("budget", mode="before")
    @classmethod
    def validate_budget(cls, value: Any) -> float:
        return _positive_number(value, "budget")

    @field_validator("interests")
    @classmethod
    def normalize_interests(cls, values: list[str]) -> list[str]:
        normalized = [value.strip() for value in values if value.strip()]
        if not normalized:
            raise ValueError("at least one non-empty interest is required")
        return normalized

    @field_validator("traveller_category")
    @classmethod
    def normalize_traveller_category(cls, value: str) -> str:
        normalized = re.sub(r"\s+", " ", value.strip().casefold())
        category = _TRAVELLER_CATEGORIES.get(normalized)
        if category is None:
            raise ValueError("traveller_category is not supported")
        return category

    @model_validator(mode="after")
    def validate_dates_and_duration(self) -> "TripRequest":
        if self.end_date < self.start_date:
            raise ValueError("end_date must be on or after start_date")
        inclusive_days = (self.end_date - self.start_date).days + 1
        if self.days is not None and self.days != inclusive_days:
            raise ValueError("days must match the inclusive travel date duration")
        return self

    @property
    def inclusive_days(self) -> int:
        return (self.end_date - self.start_date).days + 1


class DestinationRequest(TripRequest):
    """Request for AI destination recommendations."""


class ItineraryRequest(TripRequest):
    """Request for an itinerary and optional M3 travel insights."""

    destination: str
    distance_km: float | None = Field(
        default=None,
        description="Caller-provided one-way route distance; not independently verified.",
    )
    activities_per_person_per_day: float | None = Field(
        default=None,
        description="Caller-provided activity budget in INR for M3 estimates.",
    )
    dietary_preference: str = "any"
    include_weather: bool = Field(default=True, strict=True)

    @field_validator("destination")
    @classmethod
    def normalize_destination(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("destination must not be empty")
        return normalized

    @field_validator("distance_km", mode="before")
    @classmethod
    def validate_distance(cls, value: Any) -> float | None:
        if value is None:
            return None
        return _positive_number(value, "distance_km")

    @field_validator("activities_per_person_per_day", mode="before")
    @classmethod
    def validate_activity_budget(cls, value: Any) -> float | None:
        if value is None:
            return None
        return _positive_number(
            value, "activities_per_person_per_day", allow_zero=True
        )

    @field_validator("dietary_preference")
    @classmethod
    def normalize_dietary_preference(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("dietary_preference must not be empty")
        return normalized

