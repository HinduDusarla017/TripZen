import json

from .ai_engine import ask_gemini


def optimize_budget(plan, budget):

    if plan["total_cost"] <= budget:
        plan["budget_optimized"] = False
        return plan

    prompt = f"""
    You are TripZen's budget optimization tool.

    Original travel plan:
    {json.dumps(plan)}

    Maximum budget: {budget} INR

    Optimize this itinerary to fit the budget.

    Rules:
    - Suggest affordable transportation.
    - Suggest budget-friendly accommodation.
    - Recommend affordable local food.
    - Replace expensive activities with cheaper alternatives.
    - Preserve the original destination.
    - Preserve the trip duration.
    - Respect traveller preferences.
    - Do not compromise traveller safety.
    - Preserve weather-related safety precautions.
    - Do not simply reduce prices without changing the plan.
    - All costs must be treated as estimates.
    - Preserve the original JSON structure.
    - Return only valid JSON.
    """

    response = ask_gemini(prompt)
    optimized = json.loads(response)

    total = sum(
        day["estimated_cost"]
        for day in optimized["itinerary"]
    )

    if (
        total >= plan["total_cost"]
        or optimized["destination"] != plan["destination"]
        or len(optimized["itinerary"]) != len(plan["itinerary"])
        or any(
            day["estimated_cost"] < 0
            for day in optimized["itinerary"]
        )
    ):
        plan["budget_optimized"] = False
        return plan

    optimized["total_cost"] = total
    optimized["remaining_budget"] = budget - total
    optimized["within_budget"] = total <= budget
    optimized["budget_optimized"] = True
    optimized["original_cost"] = plan["total_cost"]
    optimized["estimated_savings"] = (
        plan["total_cost"] - total
    )
    optimized["price_status"] = "AI estimate"
    optimized["location_status"] = "unverified"

    return optimized
