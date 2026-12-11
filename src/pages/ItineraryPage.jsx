import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Clock,
  CloudSun,
  Wind,
  Droplets,
  Hotel,
  Utensils,
  Train,
  Wallet,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Bookmark,
  Navigation,
  Info,
  AlertCircle,
} from 'lucide-react';
import { DESTINATIONS, formatINR } from '../data/destinations';
import ItineraryMap from '../components/ItineraryMap';
import GeneratedItineraryPage from './GeneratedItineraryPage';

const REFERENCE_NOW = Date.now();

export default function ItineraryPage() {
  const { id } = useParams();
  const location = useLocation();
  const storedState = useMemo(() => {
    try {
      return {
        preferences: JSON.parse(sessionStorage.getItem('tripzen_preferences') || 'null'),
        destination: JSON.parse(
          sessionStorage.getItem('tripzen_selected_destination') || 'null'
        ),
      };
    } catch {
      return { preferences: null, destination: null };
    }
  }, []);
  const preferences = location.state?.preferences || storedState.preferences;
  const selectedDestination =
    location.state?.selectedDestination || storedState.destination;
  const destination = useMemo(() => {
    return DESTINATIONS.find((d) => d.id === id) || DESTINATIONS[0];
  }, [id]);

  const selectedSlug = selectedDestination?.name
    ?.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (preferences && selectedDestination && selectedSlug === id) {
    return (
      <GeneratedItineraryPage
        key={selectedSlug}
        preferences={preferences}
        destination={selectedDestination}
      />
    );
  }

  return <ItineraryContent key={destination.id} destination={destination} />;
}

function ItineraryContent({ destination }) {
  const navigate = useNavigate();
  const location = useLocation();

  const storedPrefs = useMemo(() => {
    try {
      const raw = sessionStorage.getItem('tripzen_preferences');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const preferences = location.state?.preferences || storedPrefs || null;

  const isTripFarOut = useMemo(() => {
    if (!preferences?.startDate) return false;
    const start = new Date(preferences.startDate);
    const diffDays = (start.getTime() - REFERENCE_NOW) / 86400000;
    return diffDays > 7;
  }, [preferences]);

  const [selectedDay, setSelectedDay] = useState(1);
  const [activeStopTitle, setActiveStopTitle] = useState(null);
  const [weatherMode, setWeatherMode] = useState(isTripFarOut ? 'pending' : 'current');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentDayPlan = useMemo(() => {
    return destination.days.find((d) => d.day === selectedDay) || destination.days[0];
  }, [destination, selectedDay]);

  const totalBudget = useMemo(() => {
    return destination.budgetBreakdown.reduce((sum, item) => sum + item.amount, 0);
  }, [destination]);

  return (
    <div className="pt-16 bg-[#F4F8FC] min-h-screen animate-page-enter">
      {/* DESTINATION HERO */}
      <section className="relative h-[400px] sm:h-[460px] flex items-end overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/95 via-[#0B1F3A]/45 to-[#071426]/35" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10 space-y-5">
          {/* Top Breadcrumb + Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white text-xs font-semibold transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Destinations
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              {DESTINATIONS.map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => navigate(`/itinerary/${dest.id}`)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    dest.id === destination.id
                      ? 'bg-sky-500 text-white shadow-sm'
                      : 'bg-white/15 hover:bg-white/25 text-white/90 backdrop-blur-md border border-white/15'
                  }`}
                >
                  {dest.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium text-sky-200">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-sky-300" />
                  {destination.location}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-sky-300" />
                  {destination.duration}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-sky-300" />
                  Best: {destination.bestSeason}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                {destination.name} Itinerary
              </h1>
              <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
                {destination.tagline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setSaved((s) => !s)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  saved
                    ? 'bg-emerald-500 text-white shadow-lg'
                    : 'bg-white text-[#0B1F3A] hover:bg-sky-50 shadow-md'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-white' : ''}`} />
                {saved ? 'Saved to TripZen' : 'Save Itinerary'}
              </button>
              <Link
                to="/planner"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-sm font-semibold transition-all"
              >
                Customize Preferences
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-20">
        {/* Top Context + Weather Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Trip Summary / Why Recommended */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-600">
                  <Sparkles className="w-3.5 h-3.5" />
                  TripZen Curated Overview
                </span>
                {preferences?.origin && (
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F4F8FC] text-[#0B1F3A]">
                    From {preferences.origin} · {preferences.travellerType}
                  </span>
                )}
              </div>
              <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                {destination.description}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F8FC] border border-sky-100 text-sm text-[#0B1F3A]/90 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
              <p>{destination.whyRecommended}</p>
            </div>
          </div>

          {/* Weather & Forecast-Pending Widget */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <CloudSun className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                    Weather Outlook
                  </h2>
                  <p className="text-xs text-slate-500">
                    {weatherMode === 'pending'
                      ? 'Trip-date weather not checked'
                      : 'Curated climate reference · not live'}
                  </p>
                </div>
              </div>

              {/* Interactive toggle so users/reviewers can view both live & forecast-pending states */}
              <div className="inline-flex rounded-full bg-[#F4F8FC] p-1 border border-slate-200/70">
                <button
                  type="button"
                  onClick={() => setWeatherMode('current')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    weatherMode === 'current'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  Climate
                </button>
                <button
                  type="button"
                  onClick={() => setWeatherMode('pending')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    weatherMode === 'pending'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  Trip Date
                </button>
              </div>
            </div>

            {weatherMode === 'pending' ? (
              <div className="rounded-2xl bg-sky-50/70 border border-sky-200/80 p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-display text-sm font-bold text-[#0B1F3A]">
                      Trip-Date Weather Not Checked
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      This curated itinerary does not fetch a live forecast for your departure
                      {preferences?.startDate ? ` (${preferences.startDate})` : ''}. Its climate reference is based on{' '}
                      <strong>{destination.weather.temp}</strong> and{' '}
                      <strong>{destination.weather.condition.toLowerCase()}</strong> and is not a trip-date forecast.
                    </p>
                  </div>
                </div>
                <p className="text-xs font-medium text-sky-800 bg-white/80 rounded-xl px-3 py-2 border border-sky-100">
                  Tip: {destination.weather.forecastNote}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-display text-3xl font-extrabold text-[#0B1F3A]">
                      {destination.weather.temp}
                    </p>
                    <p className="text-sm font-medium text-slate-600">
                      {destination.weather.condition}
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-500 space-y-1">
                    <p className="flex items-center justify-end gap-1">
                      <Droplets className="w-3.5 h-3.5 text-sky-500" />
                      Humidity: <strong className="text-[#0B1F3A]">{destination.weather.humidity}</strong>
                    </p>
                    <p className="flex items-center justify-end gap-1">
                      <Wind className="w-3.5 h-3.5 text-sky-500" />
                      Wind: <strong className="text-[#0B1F3A]">{destination.weather.wind}</strong>
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 bg-[#F4F8FC] rounded-xl px-3.5 py-2.5 border border-slate-200/70">
                  Curated climate reference only; this is not live or trip-date weather. {destination.weather.forecastNote}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* DAY-WISE TIMELINE + INTERACTIVE MAP + BUDGET BREAKDOWN */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Day-wise Timeline */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                    Day-Wise Itinerary
                  </h2>
                  <p className="text-sm text-slate-500">
                    Click any stop to highlight its location on the map.
                  </p>
                </div>

                {/* Day Selector Pills */}
                <div className="flex flex-wrap gap-2">
                  {destination.days.map((dayObj) => (
                    <button
                      key={dayObj.day}
                      type="button"
                      onClick={() => {
                        setSelectedDay(dayObj.day);
                        setActiveStopTitle(null);
                      }}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        selectedDay === dayObj.day
                          ? 'bg-[#0B1F3A] text-white shadow-sm'
                          : 'bg-[#F4F8FC] text-slate-600 hover:bg-sky-50 hover:text-sky-700 border border-slate-200/70'
                      }`}
                    >
                      Day {dayObj.day}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Day Header */}
              <div className="p-4 rounded-2xl bg-[#0B1F3A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    Day {currentDayPlan.day} Focus
                  </p>
                  <h3 className="font-display text-lg font-bold">{currentDayPlan.title}</h3>
                </div>
                <p className="text-xs text-slate-300 max-w-xs">{currentDayPlan.summary}</p>
              </div>

              {/* Timeline Stops */}
              <div className="relative pl-6 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-[11px] sm:before:left-[15px] before:top-3 before:bottom-3 before:w-0.5 before:bg-sky-100">
                {currentDayPlan.stops.map((stop, idx) => {
                  const isActive = activeStopTitle === stop.title;
                  return (
                    <div
                      key={stop.title}
                      onClick={() => setActiveStopTitle(stop.title)}
                      className={`relative rounded-2xl p-5 border transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-sky-50/70 border-sky-400 shadow-md'
                          : 'bg-[#F8FAFC] border-slate-200/80 hover:border-sky-200 hover:bg-white'
                      }`}
                    >
                      {/* Numbered Node */}
                      <span
                        className={`absolute -left-6 sm:-left-8 top-5 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white shadow-sm transition-colors ${
                          isActive
                            ? 'bg-sky-500 text-white'
                            : 'bg-[#0B1F3A] text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>

                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-sky-600">
                            <Clock className="w-3 h-3" />
                            {stop.time}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">
                            {stop.type} · {stop.duration}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600">
                          <Navigation className="w-3 h-3" />
                          Locate
                        </span>
                      </div>

                      <h4 className="font-display text-lg font-bold text-[#0B1F3A] mb-1.5">
                        {stop.title}
                      </h4>
                      <p className="text-sm text-slate-600 leading-relaxed mb-3">
                        {stop.description}
                      </p>

                      <div className="flex items-start gap-2 text-xs text-slate-600 bg-white rounded-xl px-3.5 py-2.5 border border-slate-200/70">
                        <Info className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#0B1F3A]">TripZen Tip:</strong> {stop.tip}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Interactive Leaflet Map + Budget Breakdown */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            {/* Map Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Interactive Route Map
                  </h3>
                  <p className="text-xs text-slate-500">
                    Day {currentDayPlan.day} · {currentDayPlan.stops.length} mapped waypoints
                  </p>
                </div>
                {activeStopTitle && (
                  <button
                    type="button"
                    onClick={() => setActiveStopTitle(null)}
                    className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                  >
                    Fit all stops
                  </button>
                )}
              </div>

              <ItineraryMap
                destinationName={destination.name}
                center={destination.coordinates}
                stops={currentDayPlan.stops}
                activeStopTitle={activeStopTitle}
                onSelectStop={setActiveStopTitle}
              />
            </div>

            {/* Budget Breakdown Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                      Budget Breakdown
                    </h3>
                    <p className="text-xs text-slate-500">Estimated per person</p>
                  </div>
                </div>
                <span className="font-display text-xl font-extrabold text-[#0B1F3A]">
                  {formatINR(totalBudget)}
                </span>
              </div>

              {/* Stacked Visual Bar */}
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100">
                {destination.budgetBreakdown.map((item) => (
                  <div
                    key={item.category}
                    style={{
                      width: `${Math.round((item.amount / totalBudget) * 100)}%`,
                      backgroundColor: item.color,
                    }}
                    title={`${item.category}: ${formatINR(item.amount)}`}
                  />
                ))}
              </div>

              {/* Itemized List */}
              <div className="space-y-2.5">
                {destination.budgetBreakdown.map((item) => {
                  const pct = Math.round((item.amount / totalBudget) * 100);
                  return (
                    <div
                      key={item.category}
                      className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 last:border-b-0"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-slate-700 font-medium">{item.category}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400">{pct}%</span>
                        <span className="font-display font-bold text-[#0B1F3A]">
                          {formatINR(item.amount)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* STAY, FOOD & TRANSPORT RECOMMENDATIONS */}
        <div className="space-y-6">
          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-sky-100 text-sky-600 text-xs font-semibold uppercase tracking-wider mb-2">
              Curated Essentials
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              Where to Stay, Eat & How to Move Around
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Stays */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0B1F3A] text-sky-300 flex items-center justify-center">
                  <Hotel className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Stay Recommendations
                  </h3>
                  <p className="text-xs text-slate-500">Matched across comfort tiers</p>
                </div>
              </div>
              <div className="space-y-3.5">
                {destination.stays.map((stay) => (
                  <div
                    key={stay.name}
                    className="p-4 rounded-2xl bg-[#F4F8FC] border border-slate-200/70 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                        {stay.tier}
                      </span>
                      <span className="text-xs font-bold text-[#0B1F3A] bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                        {stay.price}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-sm text-[#0B1F3A]">{stay.name}</h4>
                    <p className="text-xs text-slate-500">{stay.area}</p>
                    <p className="text-xs text-slate-600 pt-0.5">{stay.highlight}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Food */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Local Food & Cafes
                  </h3>
                  <p className="text-xs text-slate-500">Authentic regional flavours</p>
                </div>
              </div>
              <div className="space-y-3.5">
                {destination.food.map((item) => (
                  <div
                    key={item.dish}
                    className="p-4 rounded-2xl bg-[#F4F8FC] border border-slate-200/70 space-y-1.5"
                  >
                    <h4 className="font-display font-bold text-sm text-[#0B1F3A]">{item.dish}</h4>
                    <p className="text-xs font-semibold text-sky-600">{item.spot}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Transport */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center">
                  <Train className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Transport & Access
                  </h3>
                  <p className="text-xs text-slate-500">Getting there & getting around</p>
                </div>
              </div>
              <div className="space-y-3.5">
                <div className="p-4 rounded-2xl bg-[#F4F8FC] border border-slate-200/70 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                    Best Arrival Route
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {destination.transport.arrival}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#F4F8FC] border border-slate-200/70 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                    Local Commute
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {destination.transport.local}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B1F3A]">
                    Accessibility & Comfort
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {destination.transport.accessibility}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
