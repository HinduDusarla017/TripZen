import { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  MapPin,
  Sparkles,
  ArrowRight,
  Search,
  Wallet,
  SlidersHorizontal,
  Star,
  Clock,
  RotateCcw,
} from 'lucide-react';
import {
  DESTINATIONS,
  formatINR,
  scoreDestinationMatch,
} from '../data/destinations';

const FILTER_TABS = [
  'All Destinations',
  'Mountains & Valleys',
  'Heritage & History',
  'Coffee & Nature',
  'Under ₹15,000',
];

export default function ExplorePage() {
  const location = useLocation();
  const storedPrefs = useMemo(() => {
    try {
      const raw = sessionStorage.getItem('tripzen_preferences');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [preferences, setPreferences] = useState(
    location.state?.preferences || storedPrefs || null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All Destinations');

  const clearPreferences = () => {
    sessionStorage.removeItem('tripzen_preferences');
    setPreferences(null);
  };

  const enrichedDestinations = useMemo(() => {
    return DESTINATIONS.map((dest) => ({
      ...dest,
      matchScore: scoreDestinationMatch(dest, preferences),
    }))
      .filter((dest) => {
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          dest.name.toLowerCase().includes(q) ||
          dest.location.toLowerCase().includes(q) ||
          dest.description.toLowerCase().includes(q);

        if (!matchesSearch) return false;

        if (activeFilter === 'All Destinations') return true;
        if (activeFilter === 'Under ₹15,000') return dest.estimatedBudget.min <= 15000;
        return dest.categories.includes(activeFilter);
      })
      .sort((a, b) => (preferences ? b.matchScore - a.matchScore : 0));
  }, [preferences, searchQuery, activeFilter]);

  return (
    <div className="pt-20 bg-[#F4F8FC] min-h-screen animate-page-enter">
      {/* Header Banner */}
      <section className="bg-white border-b border-slate-200/80 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Destination Discovery
              </span>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B1F3A] tracking-tight">
                {preferences
                  ? 'Destinations tailored to your journey'
                  : 'Curated places across India'}
              </h1>
              <p className="text-slate-600 text-base sm:text-lg">
                Explore handpicked hill stations, ancient ruins, and lakeside sanctuaries with transparent
                budgets and living itineraries.
              </p>
            </div>

            {/* Search Box */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Araku, Hampi, Coorg..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F4F8FC] border border-slate-200 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
              />
            </div>
          </div>

          {/* Active Planner Preferences Summary Banner */}
          {preferences && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#0B1F3A] text-white shadow-md">
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 font-semibold">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Personalized Ranking Active
                </span>
                <span className="text-slate-200">
                  From <strong className="text-white">{preferences.origin}</strong>
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-200">
                  Budget <strong className="text-white">{formatINR(preferences.budget)}</strong>
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-200">
                  Style <strong className="text-white">{preferences.travellerType}</strong>
                </span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Link
                  to="/planner"
                  className="text-xs font-semibold text-sky-300 hover:text-white underline underline-offset-4 transition-colors"
                >
                  Edit Preferences
                </Link>
                <button
                  type="button"
                  onClick={clearPreferences}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeFilter === tab
                    ? 'bg-[#0B1F3A] text-white shadow-sm'
                    : 'bg-[#F4F8FC] text-slate-600 hover:bg-sky-50 hover:text-sky-700 border border-slate-200/80'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Destination Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20">
        {enrichedDestinations.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
            <p className="font-display text-xl font-bold text-[#0B1F3A]">
              No destinations matched that filter
            </p>
            <p className="text-sm text-slate-500">
              Try clearing your search or switching back to all destinations.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('All Destinations');
              }}
              className="px-5 py-2.5 rounded-full bg-[#0B1F3A] text-white text-sm font-semibold cursor-pointer"
            >
              Show All Destinations
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {enrichedDestinations.map((dest) => (
              <article
                key={dest.id}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_10px_36px_-15px_rgba(11,31,58,0.1)] hover:shadow-[0_24px_50px_-16px_rgba(11,31,58,0.16)] transition-all duration-300 grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Large Destination Photography */}
                <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] overflow-hidden">
                  <img
                    src={dest.image}
                    alt={`${dest.name} landscape`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#071426]/10" />

                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-xs font-bold text-[#0B1F3A] shadow-sm">
                      <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                      {dest.matchScore}% Match
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#0B1F3A]/80 backdrop-blur-md text-xs font-semibold text-white">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {dest.rating}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 lg:hidden">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B1F3A]/85 text-xs font-medium text-white">
                      <Clock className="w-3.5 h-3.5 text-sky-300" />
                      {dest.duration}
                    </span>
                  </div>
                </div>

                {/* Destination Details */}
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-600 mb-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {dest.location}
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
                          {dest.name}
                        </h2>
                      </div>
                      <span className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F8FC] border border-slate-200/80 text-xs font-semibold text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-sky-500" />
                        {dest.duration} · Best {dest.bestSeason}
                      </span>
                    </div>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {dest.description}
                    </p>

                    {/* Why TripZen Recommends It */}
                    <div className="p-4 rounded-2xl bg-[#F4F8FC] border border-sky-100 space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-sky-700 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                        Why TripZen Recommends It
                      </p>
                      <p className="text-sm text-[#0B1F3A]/85 leading-relaxed">
                        {dest.whyRecommended}
                      </p>
                    </div>

                    {/* Interest Tags */}
                    <div className="flex flex-wrap gap-2">
                      {dest.categories.map((cat) => (
                        <span
                          key={cat}
                          className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer: Budget & Explore CTA */}
                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                        <Wallet className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Estimated Budget
                        </p>
                        <p className="font-display text-lg font-extrabold text-[#0B1F3A]">
                          {dest.estimatedBudget.display}{' '}
                          <span className="text-xs font-medium text-slate-500">/ person</span>
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/itinerary/${dest.id}`}
                      state={{ preferences }}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0B1F3A] hover:bg-sky-500 text-white font-semibold text-sm shadow-sm hover:shadow-md transition-all duration-300"
                    >
                      Explore Itinerary
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
