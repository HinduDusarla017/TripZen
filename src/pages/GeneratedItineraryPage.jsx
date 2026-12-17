import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CloudSun,
  Hotel,
  LoaderCircle,
  MapPin,
  Sparkles,
  Train,
  Utensils,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../data/destinations';
import { generateItinerary } from '../services/api';
import ItineraryMap from '../components/ItineraryMap';

function amount(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? formatINR(value)
    : 'Not available';
}

function getCoordinatePair(value) {
  const latitude = value?.latitude;
  const longitude = value?.longitude;
  if (
    typeof latitude !== 'number' ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    typeof longitude !== 'number' ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }
  return [latitude, longitude];
}

function apiRequest(preferences, destination) {
  const numberOfTravellers = Number(preferences.numberOfTravellers) || 1;
  const tripDays = Number(preferences.tripDays);
  const estimatedActivities = destination.estimated_budget?.activities;
  const activitiesPerPersonPerDay =
    typeof estimatedActivities === 'number' &&
    Number.isFinite(estimatedActivities) &&
    tripDays > 0
      ? estimatedActivities / (numberOfTravellers * tripDays)
      : null;
  const distance =
    typeof destination.distance_km === 'number' &&
    Number.isFinite(destination.distance_km) &&
    destination.distance_km > 0
      ? destination.distance_km
      : null;

  return {
    starting_location: preferences.origin,
    budget:
      Number(preferences.totalBudget) ||
      Number(preferences.budget) * numberOfTravellers,
    start_date: preferences.startDate,
    end_date: preferences.endDate,
    days: tripDays,
    interests: preferences.interests,
    traveller_category: preferences.travellerType,
    number_of_travellers: numberOfTravellers,
    destination: destination.name,
    distance_km: distance,
    activities_per_person_per_day: activitiesPerPersonPerDay,
    dietary_preference: 'any',
    include_weather: true,
    ...(preferences.preferredDestination
      ? { preferred_destination: preferences.preferredDestination }
      : {}),
    ...(preferences.customRequirements
      ? { custom_requirements: preferences.customRequirements }
      : {}),
    ...(preferences.travelPreferences
      ? { travel_preferences: preferences.travelPreferences }
      : {}),
  };
}

function ResultCard({ title, icon: Icon, children }) {
  return (
    <article className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
          <Icon className="w-5 h-5" />
        </div>
        <h3 className="font-display text-lg font-bold text-[#0B1F3A]">{title}</h3>
      </div>
      {children}
    </article>
  );
}

function OptionList({ options, labelKey, costKey, selected }) {
  if (!Array.isArray(options) || options.length === 0) {
    return <p className="text-sm text-slate-500">No estimate was returned for this category.</p>;
  }

  return (
    <div className="space-y-2.5">
      {options.map((option, index) => {
        const label = option[labelKey] || `Option ${index + 1}`;
        const recommended = label === selected;
        return (
          <div
            key={`${label}-${index}`}
            className={`p-3.5 rounded-2xl border ${
              recommended
                ? 'bg-sky-50 border-sky-200'
                : 'bg-[#F4F8FC] border-slate-200/70'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-bold text-[#0B1F3A]">{label}</p>
              <p className="text-sm font-bold text-[#0B1F3A]">{amount(option[costKey])}</p>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[11px] text-slate-600">
              {recommended && <span className="font-semibold text-sky-700">Recommended estimate</span>}
              {option.within_budget === true && <span>Within category budget</span>}
              {option.within_budget === false && <span>Over category budget</span>}
              {option.within_daily_budget === true && <span>Within daily budget</span>}
              {option.within_daily_budget === false && <span>Over daily budget</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function InsightContent({ insights, integrationWarning, distanceWasProvided }) {
  if (!insights) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-2">
        <p className="font-semibold text-amber-900">M3 estimates are unavailable</p>
        <p className="text-sm text-amber-800">
          {integrationWarning || 'The backend did not return travel insights for this itinerary.'}
        </p>
        {!distanceWasProvided && (
          <p className="text-sm text-amber-800">
            No usable distance estimate was supplied, so transport and the final M3 budget estimate were not calculated.
          </p>
        )}
      </div>
    );
  }

  const budget = insights.budget_estimate || {};
  const optimization = insights.budget_optimization || {};
  const weather = insights.weather || {};
  const weatherStatus = weather.data_status || 'unavailable';
  const weatherIsLive = weatherStatus === 'live' || weatherStatus === 'partial';
  const weatherLabel =
    weatherStatus === 'live'
      ? 'Live weather data'
      : weatherStatus === 'partial'
        ? 'Partial live weather data'
        : weatherStatus === 'not_requested'
          ? 'Weather not requested'
          : 'Live weather unavailable';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ResultCard title="Transportation Estimates" icon={Train}>
          <p className="text-xs text-slate-500">
            Round-trip group estimates · route and fares not verified
          </p>
          <OptionList
            options={insights.transport?.transport_options}
            labelKey="transport_mode"
            costKey="estimated_round_trip_group_cost"
            selected={insights.transport?.recommended_option}
          />
          {insights.transport?.reason_for_recommendation && (
            <p className="text-xs text-slate-600 leading-relaxed">
              {insights.transport.reason_for_recommendation}
            </p>
          )}
        </ResultCard>

        <ResultCard title="Accommodation Estimates" icon={Hotel}>
          <p className="text-xs text-slate-500">
            Planning estimates · availability and actual prices not verified
          </p>
          <OptionList
            options={insights.accommodation?.accommodation_options}
            labelKey="accommodation_type"
            costKey="estimated_total_accommodation_cost"
            selected={insights.accommodation?.recommended_option}
          />
          {insights.accommodation?.reason_for_recommendation && (
            <p className="text-xs text-slate-600 leading-relaxed">
              {insights.accommodation.reason_for_recommendation}
            </p>
          )}
        </ResultCard>

        <ResultCard title="Food Estimates" icon={Utensils}>
          <p className="text-xs text-slate-500">
            Estimated total for the group · not live menu prices
          </p>
          <OptionList
            options={insights.food?.meal_categories}
            labelKey="meal_category"
            costKey="estimated_total_group_cost"
            selected={insights.food?.recommended_meal_category}
          />
          {insights.food?.budget_message && (
            <p className="text-xs text-slate-600 leading-relaxed">
              {insights.food.budget_message}
            </p>
          )}
        </ResultCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ResultCard title="Budget Optimization" icon={Wallet}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Total estimated M3 expenses</p>
              <p className="font-display text-2xl font-extrabold text-[#0B1F3A]">
                {amount(budget.total_estimated_expenses)}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold">
              {optimization.status || optimization.overall_budget_status || 'Estimate'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              ['Transport', budget.transport_expenses],
              ['Accommodation', budget.accommodation_expenses],
              ['Food', budget.food_expenses],
              ['Activities', budget.activity_expenses],
              ['Contingency', budget.contingency_expenses],
              ['Remaining budget', budget.remaining_budget],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-[#F4F8FC] p-3">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="font-semibold text-[#0B1F3A]">{amount(value)}</p>
              </div>
            ))}
          </div>
          {optimization.reason && (
            <p className="text-xs text-slate-600 leading-relaxed">{optimization.reason}</p>
          )}
        </ResultCard>

        <ResultCard title="Weather Outlook" icon={CloudSun}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                weatherIsLive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              {weatherLabel}
            </span>
            {weather.source && <span className="text-xs text-slate-500">{weather.source}</span>}
          </div>
          {weatherIsLive && Array.isArray(weather.forecast) && weather.forecast.length > 0 ? (
            <div className="space-y-2">
              {weather.forecast.map((day) => (
                <div
                  key={day.date}
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl bg-[#F4F8FC] p-3 text-xs"
                >
                  <strong className="text-[#0B1F3A]">{day.date}</strong>
                  <span className="text-slate-600">
                    {day.temperature_min_c ?? '—'}°–{day.temperature_max_c ?? '—'}°C
                  </span>
                  <span className="text-slate-600">
                    Rain: {day.precipitation_probability_percent ?? '—'}%
                  </span>
                  <span className="text-slate-600">
                    Wind: {day.wind_speed_max_kmh ?? '—'} km/h
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              {weather.error ||
                'No live forecast is available. The itinerary does not substitute a historical or hardcoded forecast.'}
            </p>
          )}
          {Array.isArray(weather.travel_advice) && weather.travel_advice.length > 0 && (
            <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
              {weather.travel_advice.map((advice, index) => (
                <li key={`${advice}-${index}`}>{advice}</li>
              ))}
            </ul>
          )}
          {weather.fetched_at && (
            <p className="text-[11px] text-slate-400">Fetched {weather.fetched_at}</p>
          )}
        </ResultCard>
      </div>
    </div>
  );
}

export default function GeneratedItineraryPage({ preferences, destination }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    generateItinerary(apiRequest(preferences, destination))
      .then((data) => {
        if (!Array.isArray(data.itinerary)) {
          throw new Error('TripZen API did not return an itinerary. Please retry.');
        }
        if (active) setResult(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [preferences, destination, retryCount]);

  const distanceWasProvided =
    typeof destination.distance_km === 'number' &&
    Number.isFinite(destination.distance_km) &&
    destination.distance_km > 0;
  const referenceImage =
    destination.image || '/images/hero-mountain.jpg';
  const insights = result?.travel_insights;
  const destinationCoordinates = getCoordinatePair(
    result?.destination_coordinates
  );
  const mapStops = destinationCoordinates
    ? [
        {
          title: destination.name,
          time: 'Trip destination',
          type: 'Geocoded destination',
          duration: 'Destination only',
          coords: destinationCoordinates,
        },
      ]
    : [];

  return (
    <div className="pt-16 bg-[#F4F8FC] min-h-screen animate-page-enter">
      <section className="bg-[#0B1F3A] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Link
            to="/explore"
            state={{ preferences }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-200 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to recommendations
          </Link>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-sky-200 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                AI-generated itinerary
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold">
                {destination.name} Itinerary
              </h1>
              <p className="text-slate-200">
                From {preferences.origin} · {preferences.tripDays} days ·{' '}
                {preferences.numberOfTravellers || 1} travellers
              </p>
            </div>
            <img
              src={referenceImage}
              alt={`${destination.name} illustrative landscape`}
              className="hidden lg:block w-56 h-32 object-cover rounded-2xl opacity-80"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <p className="flex items-start gap-2 rounded-xl bg-amber-400/10 border border-amber-200/30 p-3 text-sm text-amber-100">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
              AI locations are unverified. Route distance{' '}
              {distanceWasProvided
                ? `(${destination.distance_km} km) is an AI estimate, not independently verified.`
                : 'was not available; transport estimates may be omitted.'}
            </p>
            <p className="flex items-start gap-2 rounded-xl bg-sky-400/10 border border-sky-200/30 p-3 text-sm text-sky-100">
              <Wallet className="w-4 h-4 shrink-0 mt-0.5" />
              Costs are estimates, not live prices, bookings, or fare quotes.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-20 space-y-8">
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <LoaderCircle className="w-8 h-8 text-sky-500 animate-spin mx-auto" />
            <p className="font-display text-lg font-bold text-[#0B1F3A]">
              Generating your itinerary and travel estimates…
            </p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-rose-200 space-y-4">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <p className="font-display text-xl font-bold text-[#0B1F3A]">
              We couldn’t generate this itinerary
            </p>
            <p role="alert" className="text-sm text-slate-600">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError('');
                setResult(null);
                setRetryCount((count) => count + 1);
              }}
              className="px-5 py-2.5 rounded-full bg-[#0B1F3A] text-white text-sm font-semibold cursor-pointer"
            >
              Retry itinerary
            </button>
          </div>
        ) : result ? (
          <>
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                    AI itinerary estimate
                  </p>
                  <p className="font-display text-3xl font-extrabold text-[#0B1F3A] mt-1">
                    {amount(result.total_cost)}
                  </p>
                  {result.cost_note && <p className="text-sm text-slate-600 mt-1">{result.cost_note}</p>}
                </div>
                <div className="text-sm sm:text-right text-slate-600 space-y-1">
                  <p>Remaining group budget: <strong className="text-[#0B1F3A]">{amount(result.remaining_budget)}</strong></p>
                  <p>
                    Budget status:{' '}
                    <strong className={result.within_budget ? 'text-emerald-700' : 'text-amber-700'}>
                      {result.within_budget === true
                        ? 'Within budget'
                        : result.within_budget === false
                          ? 'Over budget'
                          : 'Not available'}
                    </strong>
                  </p>
                  <p className="text-xs">Source: {result.budget_source || result.price_status || 'AI estimate'}</p>
                </div>
              </div>
            </div>

            {result.integration_warning && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900">
                {result.integration_warning}
              </div>
            )}

            <section className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                  Destination Map
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  {destinationCoordinates
                    ? 'Open-Meteo geocoding returned this destination pin. Itinerary stops are not individually geocoded, and no road route is shown.'
                    : 'A destination map is unavailable because its coordinates could not be verified.'}
                </p>
              </div>
              {destinationCoordinates && (
                <ItineraryMap
                  destinationName={destination.name}
                  center={destinationCoordinates}
                  stops={mapStops}
                  activeStopTitle={null}
                />
              )}
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {result.itinerary.map((day) => (
                <article
                  key={day.day}
                  className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                        Day {day.day}
                      </p>
                      <h2 className="font-display text-xl font-bold text-[#0B1F3A] mt-1">
                        {day.title}
                      </h2>
                    </div>
                    <span className="shrink-0 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                      Est. {amount(day.estimated_cost)}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {[
                      ['Morning', day.morning],
                      ['Afternoon', day.afternoon],
                      ['Evening', day.evening],
                      ['Food', day.food],
                      ['Stay', day.stay],
                      ['Transport', day.transport],
                      ['Weather note', day.weather_advice],
                    ]
                      .filter(([, value]) => typeof value === 'string' && value.trim())
                      .map(([label, value]) => (
                        <div key={label} className="rounded-xl bg-[#F4F8FC] p-3.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                            {label}
                          </p>
                          <p className="text-sm text-slate-700 mt-1 leading-relaxed">{value}</p>
                        </div>
                      ))}
                  </div>
                </article>
              ))}
            </div>

            {Array.isArray(result.travel_tips) && result.travel_tips.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
                <h2 className="font-display text-xl font-bold text-[#0B1F3A] mb-3">Travel Tips</h2>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                  {result.travel_tips.map((tip, index) => <li key={`${tip}-${index}`}>{tip}</li>)}
                </ul>
              </div>
            )}

            {Array.isArray(result.availability_checks) && result.availability_checks.length > 0 && (
              <div className="bg-amber-50 rounded-3xl p-6 border border-amber-200">
                <h2 className="font-display text-xl font-bold text-amber-900 mb-3">Verify Before You Go</h2>
                <ul className="list-disc pl-5 space-y-1 text-sm text-amber-900">
                  {result.availability_checks.map((check, index) => (
                    <li key={`${check}-${index}`}>{check}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.weather_summary && (
              <div className="bg-white rounded-2xl p-5 border border-slate-200 text-sm text-slate-700">
                <strong className="text-[#0B1F3A]">AI weather planning note: </strong>
                {result.weather_summary}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  M3 Travel Insights
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Transportation, accommodation, food, and budget figures are estimates. Weather status is shown separately.
                </p>
              </div>
              <InsightContent
                insights={insights}
                integrationWarning={result.integration_warning}
                distanceWasProvided={distanceWasProvided}
              />
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
