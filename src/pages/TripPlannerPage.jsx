import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin,
  Wallet,
  Calendar,
  Sparkles,
  ArrowRight,
  Mountain,
  Landmark,
  Coffee,
  Camera,
  Car,
  Heart,
  Compass,
  Utensils,
  User,
  GraduationCap,
  Users,
  HeartHandshake,
  Check,
  Clock,
} from 'lucide-react';
import {
  POPULAR_ORIGIN_CITIES,
  TRAVELLER_CATEGORIES,
  formatINR,
} from '../data/destinations';

const INTEREST_CARDS = [
  { id: 'Mountains & Valleys', icon: Mountain, desc: 'Misty peaks & viewpoints' },
  { id: 'Heritage & History', icon: Landmark, desc: 'Temples, forts & palaces' },
  { id: 'Coffee & Nature', icon: Coffee, desc: 'Plantations & forest trails' },
  { id: 'Photography', icon: Camera, desc: 'Golden-hour landscapes' },
  { id: 'Road Trips', icon: Car, desc: 'Scenic ghats & highways' },
  { id: 'Wellness & Calm', icon: Heart, desc: 'Slow mornings & lakes' },
  { id: 'Adventure', icon: Compass, desc: 'Treks, caves & coracles' },
  { id: 'Local Cuisine', icon: Utensils, desc: 'Authentic regional flavours' },
];

const TRAVELLER_ICONS = {
  Solo: User,
  Students: GraduationCap,
  Families: Users,
  'Senior Travellers': HeartHandshake,
};

const BUDGET_PRESETS = [
  { label: 'Smart Saver', amount: 10000 },
  { label: 'Comfort', amount: 16000 },
  { label: 'Boutique', amount: 24000 },
  { label: 'Luxury', amount: 36000 },
];

const TODAY_STR = new Date().toISOString().split('T')[0];
const DEFAULT_START = new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0];
const DEFAULT_END = new Date(Date.now() + 12 * 86400000).toISOString().split('T')[0];

export default function TripPlannerPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const preselectedTraveller = location.state?.preselectedTraveller;

  const todayStr = TODAY_STR;
  const [origin, setOrigin] = useState('Hyderabad');
  const [budget, setBudget] = useState(16000);
  const [numberOfTravellers, setNumberOfTravellers] = useState(2);
  const [startDate, setStartDate] = useState(DEFAULT_START);
  const [endDate, setEndDate] = useState(DEFAULT_END);
  const [interests, setInterests] = useState(['Mountains & Valleys', 'Coffee & Nature']);
  const [travellerType, setTravellerType] = useState(preselectedTraveller || 'Families');

  const tripDays = useMemo(() => {
    if (!startDate || !endDate) return 3;
    const s = new Date(startDate);
    const e = new Date(endDate);
    const diff = Math.round((e - s) / 86400000) + 1;
    return diff > 0 ? diff : 1;
  }, [startDate, endDate]);

  const toggleInterest = (id) => {
    setInterests((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((item) => item !== id) : prev) : [...prev, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const preferences = {
      origin: origin.trim() || 'Hyderabad',
      budget: Number(budget),
      totalBudget: Number(budget) * Number(numberOfTravellers),
      numberOfTravellers: Number(numberOfTravellers),
      startDate,
      endDate,
      tripDays,
      interests,
      travellerType,
    };
    sessionStorage.setItem('tripzen_preferences', JSON.stringify(preferences));
    navigate('/explore', { state: { preferences } });
  };

  return (
    <div className="pt-20 bg-[#F4F8FC] min-h-screen animate-page-enter">
      {/* Header Banner */}
      <section className="bg-[#0B1F3A] text-white py-12 sm:py-16 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-sky-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            AI Trip Planner
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
            Design your ideal journey in 60 seconds
          </h1>
          <p className="text-slate-300 text-base sm:text-lg mt-3 max-w-2xl">
            Tell TripZen where you start, your comfortable budget in Indian Rupees, and what moves you.
            We’ll match destinations and pace every day to fit.
          </p>
        </div>
      </section>

      {/* Main Form Card */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 pb-20 relative z-20">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Card 1: Starting Location & Dates */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_36px_-15px_rgba(11,31,58,0.1)] border border-slate-200/80 space-y-7">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Starting Location */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 font-display text-lg font-bold text-[#0B1F3A]">
                  <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </span>
                  Starting Location
                </label>
                <p className="text-sm text-slate-500">
                  Used to tailor transit routes and travel-time estimates.
                </p>
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Enter your city (e.g., Hyderabad)"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#0B1F3A] font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  {POPULAR_ORIGIN_CITIES.slice(0, 6).map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setOrigin(city)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        origin === city
                          ? 'bg-[#0B1F3A] text-white'
                          : 'bg-[#F4F8FC] text-slate-600 hover:bg-sky-50 hover:text-sky-700 border border-slate-200/70'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>

              {/* Start Date & End Date */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 font-display text-lg font-bold text-[#0B1F3A]">
                    <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                      <Calendar className="w-4 h-4" />
                    </span>
                    Travel Dates
                  </label>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    {tripDays} {tripDays === 1 ? 'Day' : 'Days'}
                  </span>
                </div>
                <p className="text-sm text-slate-500">
                  Pick your travel window for seasonal & weather readiness.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Start Date
                    </span>
                    <input
                      type="date"
                      value={startDate}
                      min={todayStr}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        if (endDate && e.target.value > endDate) {
                          setEndDate(e.target.value);
                        }
                      }}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#0B1F3A] font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      End Date
                    </span>
                    <input
                      type="date"
                      value={endDate}
                      min={startDate || todayStr}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#0B1F3A] font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Budget in Indian Rupees */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_36px_-15px_rgba(11,31,58,0.1)] border border-slate-200/80 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <label className="flex items-center gap-2 font-display text-lg font-bold text-[#0B1F3A]">
                  <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </span>
                  Budget Per Person (INR)
                </label>
                <p className="text-sm text-slate-500">
                  Covers stays, local travel, dining, and activity entries.
                </p>
              </div>
              <div className="px-5 py-2.5 rounded-2xl bg-[#0B1F3A] text-white font-display text-2xl font-extrabold tracking-tight self-start sm:self-auto">
                {formatINR(budget)}
              </div>
            </div>

            <div className="pt-2">
              <input
                type="range"
                min={6000}
                max={45000}
                step={500}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-500"
              />
              <div className="flex justify-between text-xs font-medium text-slate-400 mt-2">
                <span>₹6,000 (Backpacker)</span>
                <span>₹20,000 (Smart Comfort)</span>
                <span>₹45,000+ (Luxury)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setBudget(preset.amount)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    budget === preset.amount
                      ? 'bg-sky-50 border-sky-400 shadow-sm'
                      : 'bg-[#F8FAFC] border-slate-200/80 hover:border-sky-200'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-500">{preset.label}</p>
                  <p className="font-display text-base font-bold text-[#0B1F3A] mt-0.5">
                    {formatINR(preset.amount)}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
              <label className="space-y-2 text-sm font-semibold text-[#0B1F3A]">
                Number of Travellers
                <input
                  type="number"
                  min="1"
                  max="50"
                  step="1"
                  value={numberOfTravellers}
                  onChange={(e) => setNumberOfTravellers(Math.max(1, Number(e.target.value) || 1))}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#0B1F3A] font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                />
              </label>
              <div className="rounded-2xl bg-sky-50 border border-sky-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
                  Estimated Total Group Budget
                </p>
                <p className="font-display text-xl font-extrabold text-[#0B1F3A] mt-1">
                  {formatINR(Number(budget) * numberOfTravellers)}
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  {formatINR(budget)} per person × {numberOfTravellers} {numberOfTravellers === 1 ? 'traveller' : 'travellers'}
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Travel Interests */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_36px_-15px_rgba(11,31,58,0.1)] border border-slate-200/80 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  What draws you to a destination?
                </h2>
                <p className="text-sm text-slate-500">
                  Select one or more travel interests to personalize recommendations.
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-sky-50 text-sky-700">
                {interests.length} selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {INTEREST_CARDS.map((item) => {
                const Icon = item.icon;
                const selected = interests.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleInterest(item.id)}
                    className={`group relative flex items-start gap-3.5 p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                      selected
                        ? 'bg-[#0B1F3A] border-[#0B1F3A] text-white shadow-md'
                        : 'bg-[#F8FAFC] border-slate-200/80 text-[#0B1F3A] hover:border-sky-300 hover:bg-white'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        selected
                          ? 'bg-sky-500 text-white'
                          : 'bg-white text-sky-600 border border-slate-200/70'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold leading-snug">{item.id}</p>
                      <p
                        className={`text-xs mt-0.5 ${
                          selected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                    {selected && (
                      <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-sky-500 flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 4: Traveller Category */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_36px_-15px_rgba(11,31,58,0.1)] border border-slate-200/80 space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                Who is travelling?
              </h2>
              <p className="text-sm text-slate-500">
                TripZen adjusts daily walking pace, stay types, and transit comfort accordingly.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {TRAVELLER_CATEGORIES.map((cat) => {
                const Icon = TRAVELLER_ICONS[cat.id];
                const active = travellerType === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setTravellerType(cat.id)}
                    className={`p-5 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                      active
                        ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-500/20 shadow-sm'
                        : 'bg-[#F8FAFC] border-slate-200/80 hover:border-sky-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          active
                            ? 'bg-[#0B1F3A] text-sky-300'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          active ? 'border-sky-500 bg-sky-500' : 'border-slate-300'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 text-white" />}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#0B1F3A]">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {cat.subtitle}
                    </p>
                    <p className="text-[11px] font-semibold text-sky-600 mt-2.5 uppercase tracking-wider">
                      {cat.pace}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0B1F3A] text-white rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Ready for personalized discovery
              </p>
              <p className="font-display text-lg sm:text-xl font-bold">
                From {origin || 'India'} · {formatINR(Number(budget) * numberOfTravellers)} group budget · {numberOfTravellers} travellers
              </p>
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-display font-bold text-base shadow-lg shadow-sky-950/40 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
            >
              Discover My Destinations
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
