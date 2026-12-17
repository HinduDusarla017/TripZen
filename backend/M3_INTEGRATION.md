# M3 Travel Intelligence Integration

`m3_travel_tools.travel_insights.generate_travel_insights` combines TripZen's
transport, accommodation, food, weather, and budget tools into one
JSON-serializable response. It uses only Python standard libraries and does not
create a web server or depend on FastAPI or Gemini.

## Run and test

From the repository root:

```powershell
$env:PYTHONPATH = (Resolve-Path backend).Path
python backend\demo_m3.py
python backend\demo_m3.py --no-weather
python -m pytest backend\m3_tests -q
```

`python backend\demo_m3.py` requests a real Open-Meteo forecast by default.
`--no-weather` explicitly disables the request and returns
`weather.data_status="not_requested"`. The demo's cost estimates are
deterministic in both modes. API failures return an unavailable weather status
with an error; no weather values are substituted.

## Public function signatures

```python
from decimal import Decimal
from typing import Mapping, Sequence

generate_travel_insights(
    origin: str,
    destination: str,
    distance_km: Decimal | int | float,
    start_date: str,
    end_date: str,
    number_of_days: int,
    number_of_travellers: int,
    traveller_category: str,
    total_budget: Decimal | int | float,
    activities_per_person_per_day: Decimal | int | float,
    accommodation_budget: Decimal | int | float | None = None,
    dietary_preference: str = "any",
    daily_food_budget_per_person: Decimal | int | float | None = None,
    contingency_percentage: Decimal | int | float = 10,
    include_weather: bool = True,
) -> dict[str, object]
```

The engine calls these existing APIs:

```python
estimate_budget(
    total_budget: Decimal | int | float,
    number_of_days: int,
    number_of_travellers: int,
    transport_cost: Decimal | int | float,
    accommodation_per_night: Decimal | int | float,
    food_per_person_per_day: Decimal | int | float,
    activities_per_person_per_day: Decimal | int | float,
    contingency_percentage: Decimal | int | float = 10,
) -> dict[str, object]

recommend_transport(
    origin: str,
    destination: str,
    distance_km: Decimal | int | float,
    number_of_travellers: int,
    traveller_category: str,
    total_budget: Decimal | int | float,
) -> dict[str, object]

recommend_accommodation(
    destination: str,
    number_of_days: int,
    number_of_travellers: int,
    traveller_category: str,
    accommodation_budget: Decimal | int | float,
) -> dict[str, object]

recommend_food(
    destination: str,
    number_of_days: int,
    number_of_travellers: int,
    traveller_category: str,
    dietary_preference: str = "any",
    daily_food_budget_per_person: Decimal | int | float | None = None,
) -> dict[str, object]

get_coordinates(
    destination: str, country_code: str = "IN",
) -> dict[str, str | float]

get_weather_forecast(
    latitude: int | float,
    longitude: int | float,
    start_date: str,
    end_date: str,
) -> dict[str, object]

generate_weather_advice(
    daily_forecast: Sequence[Mapping[str, object]],
) -> dict[str, list[str]]

get_weather_insights(
    destination: str,
    start_date: str,
    end_date: str,
    country_code: str = "IN",
) -> dict[str, object]
```

For the central backend/orchestrator, import and call the integration function
and pass its dictionary through or serialize it with `json.dumps`:

```python
from backend.m3_travel_tools.travel_insights import generate_travel_insights

result = generate_travel_insights(
    origin=request.origin,
    destination=request.destination,
    distance_km=request.distance_km,
    start_date=request.start_date,
    end_date=request.end_date,
    number_of_days=request.number_of_days,
    number_of_travellers=request.number_of_travellers,
    traveller_category=request.traveller_category,
    total_budget=request.total_budget,
    activities_per_person_per_day=request.activities_per_person_per_day,
    accommodation_budget=request.accommodation_budget,
    dietary_preference=request.dietary_preference,
    daily_food_budget_per_person=request.daily_food_budget_per_person,
)
```

The function is synchronous. In an asynchronous FastAPI handler, run it in a
worker thread so the blocking `urllib` weather requests do not block the event
loop. The Open-Meteo geocoding and forecast requests each have a 10-second
timeout.

`generate_travel_insights` requires the caller to provide route distance and
activity cost. A missing distance raises `ValueError`; the engine never treats
an unknown transport cost as zero. Weather dates are passed to Open-Meteo.
Weather fetching is enabled by default; `include_weather=False` skips it.

All monetary fields use INR. `activities_per_person_per_day` and
`distance_km` are required caller inputs; the engine does not invent activity
prices or city-to-city distances. Counts must be positive integers, budgets and
costs must be finite and non-negative (the budget tool requires a positive
overall budget), and each recommendation tool validates its inputs.

## Response contract

The response is a JSON-serializable dictionary. Its top-level keys are:

```text
origin, destination, trip_details, currency, data_status,
data_status_by_component, transport, accommodation, food, budget_estimate,
budget_optimization, weather, errors, sources
```

`trip_details` contains `distance_km`, `start_date`, `end_date`,
`number_of_days`, `number_of_travellers`, `traveller_category`, and
`dietary_preference`.

- `transport`, `accommodation`, `food`: original specialized-tool comparisons
  and recommendations.
- `budget_estimate`: the selected combination recalculated by
  `estimate_budget`, including itemized costs, contingency, remaining budget,
  utilization, and over-budget suggestions.
- `budget_optimization`: overall and component budget fit, the original
  preference-based selection, the selection used for the final estimate, and
  whether the engine changed the combination.
- `weather`: the Open-Meteo result, including `data_status`, `fetched_at`, and
  `error`. A weather failure leaves cost estimates available. Offline mode uses
  `data_status="not_requested"` and an empty forecast; it does not create
  substitute weather.
- `data_status_by_component`, `errors`, and `sources`: provenance and failure
  details for the orchestrator.

Nested response keys are preserved from the specialized tools:

- `transport`: `origin`, `destination`, `distance_km`,
  `number_of_travellers`, `traveller_category`, `total_budget`, `currency`,
  `transport_options`, `recommended_option`, `reason_for_recommendation`,
  `budget_status`, `data_status`, `cost_assumptions`. Each option has
  `transport_mode`, `estimated_round_trip_cost_per_person`,
  `estimated_round_trip_group_cost`,
  `estimated_one_way_travel_duration_hours`, `advantages`, `limitations`,
  `suitability_for_traveller_category`, `route_availability`, and
  `within_budget`.
- `accommodation`: `destination`, `number_of_days`, `number_of_nights`,
  `number_of_travellers`, `traveller_category`, `accommodation_budget`,
  `currency`, `accommodation_options`, `recommended_option`,
  `reason_for_recommendation`, `budget_status`, `data_status`,
  `cost_assumptions`. Each option includes `accommodation_type`,
  `estimated_nightly_group_cost`, `estimated_total_accommodation_cost`,
  `number_of_rooms_or_beds`, `unit_type`, `advantages`, `limitations`,
  `suitability_for_traveller_category`, `availability`, and `within_budget`.
- `food`: `destination`, `number_of_days`, `number_of_travellers`,
  `traveller_category`, `dietary_preference`,
  `daily_food_budget_per_person`, `currency`, `meal_categories`,
  `recommended_meal_category`, `estimated_daily_food_cost_per_person`,
  `estimated_total_group_food_cost`, `practical_food_recommendations`,
  `budget_saving_suggestions`, `dietary_considerations`, `budget_status`,
  `budget_message`, `data_status`, and `cost_assumptions`.
  Each `meal_categories` item has `meal_category`,
  `estimated_daily_cost_per_person`, `estimated_total_group_cost`, and
  `within_daily_budget`.
- `budget_estimate`: `currency`, `data_status`, `total_budget`,
  `transport_expenses`, `accommodation_expenses`, `food_expenses`,
  `activity_expenses`, `contingency_expenses`,
  `total_estimated_expenses`, `remaining_budget`,
  `budget_utilization_percentage`, `per_person_estimated_cost`,
  `is_within_budget`, and `optimization_suggestions`.
- `budget_optimization`: `overall_budget_status`, `status`,
  `component_budget_fit`, `optimization_applied`, `preference_selection`,
  `selected_options_for_estimate`, and `reason`.
- `weather`: `destination`, `coordinates`, `forecast`, `travel_advice`,
  `packing_suggestions`, `data_status`, `source`, `fetched_at`, and `error`.
  Each daily forecast has `date`, `temperature_max_c`, `temperature_min_c`,
  `precipitation_probability_percent`, `weather_code`, and
  `wind_speed_max_kmh`.
- Each `errors` item has `component` and `message`. `sources` has `weather`
  and `costs`.

Cost tools are always marked `estimated`. The root `data_status` is `mixed`
when weather is live or partial, otherwise `estimated`; inspect
`data_status_by_component.weather` for the precise weather state
(`live`, `partial`, `unavailable`, or `not_requested`).

The optimizer keeps the category-preferred combination when it fits. If not,
it searches available modeled combinations that meet their component limits
and chooses the lowest-cost combination that fits the total budget. If no
combination fits, it reports the least-cost estimate, keeps the user's budget
unchanged, and marks the overall status `over_budget`. If an individual
component has no modeled option within its own limit, it marks that component
as unmet and shows a least-cost estimate for transparency, not as a claim that
the plan is affordable. Accommodation expense is zero for a one-day trip
(zero nights). `estimate_budget` calculates contingency once, on the sum of
transport, accommodation, food, and activity estimates; the integration layer
does not add a second contingency.

`budget_optimization.preference_selection` records the component tools'
initial recommendations. `budget_optimization.selected_options_for_estimate`
records the options actually used in `budget_estimate`; use this field as the
final selected combination if optimization changed the initial preferences.
The expense fields are calculated from those selected options.

## Estimation assumptions and limitations

The deterministic defaults are exposed as module-level dictionaries so the
team can tune them for the hackathon:

- Transport: train ₹1.50 and bus ₹2 per passenger-kilometre; private car ₹14
  per vehicle-kilometre, shared among the group; flight ₹1,500 base plus ₹5 per
  passenger-kilometre per one-way leg, included only from 400 km. Estimated
  one-way duration uses 60 km/h plus 0.5 hours for trains, 55 km/h plus 0.5
  hours for buses, 60 km/h plus 0.5 hours for private cars, and 700 km/h plus
  2.5 hours for flights. These are broad planning assumptions, not schedules.
  The private-car estimate excludes route-specific tolls and parking.
- Accommodation per night: hostel bed ₹650; budget hotel room ₹1,800 (two
  travellers); homestay unit ₹3,000 (four travellers); mid-range hotel room
  ₹3,800 (two travellers). Nights are `number_of_days - 1`; comfort is inferred
  from traveller category because an explicit comfort preference is not part
  of the function inputs.
- Food per person per day for three meals: budget ₹350, standard ₹750, and
  premium ₹1,600. These estimates are not destination-specific prices and do
  not verify dietary suitability.

No transport route, timetable, fare, accommodation, accessibility, restaurant,
menu, or availability is verified. Transport distance must come from the
caller. Check actual provider details before booking; allergy-related
ingredients and cross-contact controls must be confirmed directly with food
providers. The weather call uses Open-Meteo and can return unavailable or
partial coverage; it never substitutes fabricated forecasts.
