import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  MapPin,
  Sparkles,
  Wallet,
  SlidersHorizontal,
  Calendar,
  Map,
  CloudSun,
  Utensils,
  ShieldCheck,
  User,
  GraduationCap,
  Users,
  HeartHandshake,
  CheckCircle2,
  Star,
  Clock,
} from 'lucide-react';
import { DESTINATIONS, POPULAR_ORIGIN_CITIES } from '../data/destinations';

const STYLE_TO_INTEREST = {
  'Nature & Coffee': 'Coffee & Nature',
  'Heritage & Ruins': 'Heritage & History',
  'Mountain Adventure': 'Mountains & Valleys',
  'Lakes & Calm': 'Wellness & Calm',
};

const BUDGET_OPTIONS = [
  { label: '₹8,000 – ₹14,000', value: 12000 },
  { label: '₹12,000 – ₹22,000', value: 18000 },
  { label: '₹22,000 – ₹35,000', value: 28000 },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [quickOrigin, setQuickOrigin] = useState('Hyderabad');
  const [quickBudget, setQuickBudget] = useState(18000);
  const [quickStyle, setQuickStyle] = useState('Nature & Coffee');
  const [quickTraveller, setQuickTraveller] = useState('Families');

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate('/explore', {
      state: {
        preferences: {
          origin: quickOrigin,
          budget: Number(quickBudget),
          interests: [STYLE_TO_INTEREST[quickStyle] || 'Mountains & Valleys'],
          travellerType: quickTraveller,
          startDate: '',
          endDate: '',
        },
      },
    });
  };

  const steps = [
    {
      num: '01',
      icon: SlidersHorizontal,
      title: 'Share Your Travel DNA',
      description:
        'Pick your starting city, comfortable rupee budget, dates, interests, and who you are travelling with.',
    },
    {
      num: '02',
      icon: Sparkles,
      title: 'Smart Destination Matching',
      description:
        'TripZen filters out tourist traps and highlights places that genuinely align with your pace and season.',
    },
    {
      num: '03',
      icon: Map,
      title: 'Step Into a Living Itinerary',
      description:
        'Get a day-wise timeline, interactive OpenStreetMap route, realistic INR breakdown, stays, and food picks.',
    },
  ];

  const smartFeatures = [
    {
      icon: Compass,
      title: 'Interest-First Discovery',
      description:
        'Whether you crave misty coffee estates or ancient temple stones, recommendations adapt to your curiosity.',
    },
    {
      icon: Wallet,
      title: 'Real-Rupee Budget Engine',
      description:
        'Transparent cost breakdowns covering stays, local transit, regional meals, entry tickets, and a buffer.',
    },
    {
      icon: MapPin,
      title: 'Interactive Map Routing',
      description:
        'Every day-wise plan connects cleanly on an interactive Leaflet OpenStreetMap so distances always make sense.',
    },
    {
      icon: CloudSun,
      title: 'Weather & Season Intelligence',
      description:
        'Live seasonal climate notes and honest forecast-pending indicators help you pack right and time sunrises.',
    },
    {
      icon: Utensils,
      title: 'Local Stays, Food & Transit',
      description:
        'Curated homestays, boutique retreats, iconic regional dishes, and practical arrival routes in one place.',
    },
    {
      icon: ShieldCheck,
      title: 'Paced For Real People',
      description:
        'Smart travel buffers prevent burnout—highlighting accessible walks for seniors and value hacks for students.',
    },
  ];

  const travellerModes = [
    {
      id: 'Solo',
      icon: User,
      badge: 'Independent',
      title: 'Solo Travellers',
      description:
        'Walkable heritage lanes, safe community-centric stays, scenic rail journeys, and flexible coffee-house stops.',
      highlight: 'Curated safe transit & boutique hostels',
    },
    {
      id: 'Students',
      icon: GraduationCap,
      badge: 'Value-First',
      title: 'Student Groups',
      description:
        'Maximum adventure per rupee with sleeper/Vistadome train tips, scooter rentals, and budget-friendly cafes.',
      highlight: 'Trips curated from ₹8,500 onwards',
    },
    {
      id: 'Families',
      icon: Users,
      badge: 'Balanced Pace',
      title: 'Families',
      description:
        'Unhurried mornings, kid-friendly botanical parks and river coracles, plus trusted estate cottages.',
      highlight: 'Zero-rush scheduling with comfort breaks',
    },
    {
      id: 'Senior Travellers',
      icon: HeartHandshake,
      badge: 'Restorative',
      title: 'Senior Travellers',
      description:
        'Minimal steep climbs, battery-buggy monument access, scenic viewpoints, and calm heritage retreats.',
      highlight: 'Accessibility notes on every itinerary stop',
    },
  ];

  const featuredTop = DESTINATIONS.slice(1, 3); // Hampi & Coorg
  const featuredBottom = [DESTINATIONS[0], DESTINATIONS[3], DESTINATIONS[4]]; // Araku, Udaipur, Spiti

  return (
    <div className="animate-page-enter">
      {/* HERO SECTION */}
      <section className="relative min-h-[92vh] flex flex-col justify-between pt-28 pb-10 sm:pb-14 overflow-hidden">
        {/* Background Photography & Atmospheric Overlay */}
        <div className="absolute inset-0 -z-10">
          <img
            src="/images/hero-mountain.jpg"
            alt="Scenic misty mountain lake at sunrise"
            className="w-full h-full object-cover object-center scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#071426]/75 via-[#0B1F3A]/45 to-[#071426]/85" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071426]/65 via-transparent to-transparent" />
        </div>

        {/* Hero Copy */}
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 my-auto py-8 sm:py-12">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/25 text-sky-200 text-xs sm:text-sm font-medium tracking-wide">
              <Sparkles className="w-4 h-4 text-sky-300" />
              <span>TripZen · Discover Smarter. Travel Better.</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[64px] font-extrabold text-white tracking-tight leading-[1.06]">
              Your Journey Begins{' '}
              <span className="text-sky-300">With You.</span>
            </h1>

            <p className="text-base sm:text-xl text-slate-100/90 leading-relaxed max-w-2xl font-normal">
              Discover destinations that match your interests, budget and travel style. Let TripZen
              turn your travel preferences into personalized journeys.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/planner"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-semibold text-base shadow-xl shadow-sky-950/40 transition-all duration-300 hover:-translate-y-0.5"
              >
                Start Planning
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/30 text-white font-semibold text-base transition-all duration-300"
              >
                Explore Destinations
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Travel Search / Trip-Planning Panel */}
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-4">
          <form
            onSubmit={handleHeroSearch}
            className="bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6 shadow-[0_28px_65px_-15px_rgba(7,20,38,0.5)] border border-white/80"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
              {/* Starting City */}
              <div className="lg:col-span-3 space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-sky-500" />
                  Starting From
                </label>
                <select
                  value={quickOrigin}
                  onChange={(e) => setQuickOrigin(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FC] border border-slate-200 text-sm font-semibold text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                >
                  {POPULAR_ORIGIN_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget Range */}
              <div className="lg:col-span-3 space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Wallet className="w-3.5 h-3.5 text-sky-500" />
                  Budget (INR)
                </label>
                <select
                  value={quickBudget}
                  onChange={(e) => setQuickBudget(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FC] border border-slate-200 text-sm font-semibold text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Travel Style */}
              <div className="lg:col-span-2 space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Compass className="w-3.5 h-3.5 text-sky-500" />
                  Travel Vibe
                </label>
                <select
                  value={quickStyle}
                  onChange={(e) => setQuickStyle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FC] border border-slate-200 text-sm font-semibold text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                >
                  {Object.keys(STYLE_TO_INTEREST).map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </div>

              {/* Traveller Type */}
              <div className="lg:col-span-2 space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Users className="w-3.5 h-3.5 text-sky-500" />
                  Travellers
                </label>
                <select
                  value={quickTraveller}
                  onChange={(e) => setQuickTraveller(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FC] border border-slate-200 text-sm font-semibold text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                >
                  <option value="Solo">Solo</option>
                  <option value="Students">Students</option>
                  <option value="Families">Families</option>
                  <option value="Senior Travellers">Senior Travellers</option>
                </select>
              </div>

              {/* Search CTA */}
              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0B1F3A] hover:bg-sky-500 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
                >
                  Find My Trip
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 1. HOW TRIPZEN WORKS */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
            <span className="inline-block px-3.5 py-1 rounded-full bg-sky-50 text-sky-600 text-xs font-semibold uppercase tracking-wider">
              How TripZen Works
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              From scattered tabs to a serene, tailored itinerary
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              Three intuitive steps designed to save hours of research and match your real travel rhythm.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 relative">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="group relative bg-[#F8FAFC] hover:bg-white rounded-3xl p-8 border border-slate-200/80 hover:border-sky-200 shadow-[0_8px_30px_-14px_rgba(11,31,58,0.08)] hover:shadow-[0_20px_45px_-15px_rgba(14,165,233,0.16)] transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-13 h-13 rounded-2xl bg-[#0B1F3A] group-hover:bg-sky-500 text-sky-300 group-hover:text-white flex items-center justify-center transition-colors duration-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="font-display text-3xl font-extrabold text-slate-200 group-hover:text-sky-200 transition-colors">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0B1F3A] mb-2.5">
                    {step.title}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. POPULAR DESTINATIONS */}
      <section className="py-20 sm:py-24 bg-[#F4F8FC] border-y border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white text-sky-600 border border-sky-100 text-xs font-semibold uppercase tracking-wider">
                Popular Destinations
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
                Handpicked landscapes across India
              </h2>
              <p className="text-slate-600 text-base sm:text-lg">
                Explore curated routes from misty Eastern Ghats coffee hills to UNESCO heritage boulders.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] hover:text-sky-600 transition-colors shrink-0"
            >
              View all destinations
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Editorial Asymmetric Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {featuredTop.map((dest) => (
              <Link
                key={dest.id}
                to={`/itinerary/${dest.id}`}
                className="group relative h-80 sm:h-[400px] rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 block"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/90 via-[#0B1F3A]/30 to-transparent" />

                <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-xs font-semibold text-[#0B1F3A]">
                    <MapPin className="w-3.5 h-3.5 text-sky-500" />
                    {dest.state}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0B1F3A]/75 backdrop-blur-md text-xs font-semibold text-white">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    {dest.rating}
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                      {dest.duration} · Best {dest.bestSeason}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      {dest.name}
                    </h3>
                    <p className="text-sm text-slate-200/90 max-w-md line-clamp-2">
                      {dest.tagline}
                    </p>
                  </div>
                  <div className="shrink-0 flex flex-col sm:items-end gap-2">
                    <span className="text-sm font-bold text-white bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20">
                      {dest.estimatedBudget.display}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 group-hover:translate-x-1 transition-transform">
                      View Itinerary <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* 3-Column Secondary Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredBottom.map((dest) => (
              <Link
                key={dest.id}
                to={`/itinerary/${dest.id}`}
                className="group relative h-76 rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-500 block"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/90 via-[#0B1F3A]/25 to-transparent" />

                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-xs font-semibold text-[#0B1F3A]">
                    <MapPin className="w-3 h-3 text-sky-500" />
                    {dest.state}
                  </span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-sky-200 font-medium">
                    <span>{dest.duration}</span>
                    <span className="font-semibold text-white">{dest.estimatedBudget.display}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {dest.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200/90 line-clamp-1">
                    {dest.tagline}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. OUR SMART FEATURES */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
            <span className="inline-block px-3.5 py-1 rounded-full bg-sky-50 text-sky-600 text-xs font-semibold uppercase tracking-wider">
              Our Smart Features
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              Thoughtful travel tech, invisible complexity
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              Every recommendation balances cost, daylight hours, transit feasibility, and comfort.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {smartFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group rounded-3xl p-7 bg-white border border-slate-200/90 hover:border-sky-300/80 shadow-[0_6px_24px_-12px_rgba(11,31,58,0.08)] hover:shadow-[0_18px_40px_-15px_rgba(14,165,233,0.18)] transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#F4F8FC] group-hover:bg-sky-500 text-sky-600 group-hover:text-white flex items-center justify-center mb-5 transition-colors duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A] mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. TRAVEL YOUR WAY */}
      <section className="py-20 sm:py-24 bg-[#F4F8FC] border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white text-sky-600 border border-sky-100 text-xs font-semibold uppercase tracking-wider">
              Travel Your Way
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              Tailored journeys for every kind of traveller
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              A backpacking student and a family travelling with grandparents shouldn’t get the same schedule.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {travellerModes.map((mode) => {
              const Icon = mode.icon;
              return (
                <Link
                  key={mode.id}
                  to="/planner"
                  state={{ preselectedTraveller: mode.id }}
                  className="group flex flex-col justify-between bg-white rounded-3xl p-7 border border-slate-200/80 hover:border-sky-300 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-sky-50 group-hover:bg-[#0B1F3A] text-sky-600 group-hover:text-sky-300 flex items-center justify-center transition-colors">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F4F8FC] text-slate-600">
                        {mode.badge}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#0B1F3A] mb-2.5">
                      {mode.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {mode.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <p className="text-xs font-medium text-sky-600 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      {mode.highlight}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] group-hover:text-sky-600 transition-colors">
                      Plan this style <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE TRIPZEN */}
      <section className="py-20 sm:py-24 bg-[#0B1F3A] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-sky-300 text-xs font-semibold uppercase tracking-wider">
                Why Choose TripZen
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight tracking-tight">
                Built for clarity, real budgets, and unforgettable local discovery.
              </h2>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                Most travel apps overwhelm you with generic checklists or inflated packages. TripZen
                organizes real Indian transit, realistic ₹ budgets, and day-wise geography into one calm
                planning canvas.
              </p>

              <div className="space-y-4 pt-2">
                {[
                  {
                    title: 'Zero cookie-cutter itineraries',
                    desc: 'Every route adapts to your origin city, dates, budget ceiling, and group pace.',
                  },
                  {
                    title: 'Map-verified daily pacing',
                    desc: 'Stops are grouped geographically so you spend hours exploring, not stuck in traffic.',
                  },
                  {
                    title: 'Honest weather & seasonal readiness',
                    desc: 'Clear climate insight plus forecast-pending awareness when booking weeks ahead.',
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <div className="w-6 h-6 rounded-full bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-300" />
                    </div>
                    <div>
                      <h4 className="font-display font-semibold text-white text-base">
                        {item.title}
                      </h4>
                      <p className="text-sm text-slate-300/85 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex flex-wrap gap-4">
                <Link
                  to="/planner"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-semibold text-sm sm:text-base transition-all shadow-lg shadow-sky-950/50"
                >
                  Build My Personalized Trip
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/itinerary/coorg"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-white font-semibold text-sm sm:text-base transition-all"
                >
                  Preview Sample Itinerary
                </Link>
              </div>
            </div>

            {/* Product Preview Card */}
            <div className="lg:col-span-6">
              <div className="bg-white text-[#0B1F3A] rounded-3xl p-5 sm:p-6 shadow-2xl border border-white/20">
                <div className="relative h-52 rounded-2xl overflow-hidden mb-5">
                  <img
                    src="/images/coorg.jpg"
                    alt="Coorg coffee plantation preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/80 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/95 text-xs font-bold text-[#0B1F3A]">
                      98% Style Match
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#0B1F3A]/85 text-xs font-medium text-sky-300">
                      20°C · Misty Breeze
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <p className="text-xs text-sky-200 font-medium">3 Days / 2 Nights · Kodagu</p>
                      <h4 className="font-display text-2xl font-bold">Coorg Coffee Escape</h4>
                    </div>
                    <span className="text-sm font-bold bg-sky-500 px-3 py-1 rounded-full">
                      ₹16,500 est.
                    </span>
                  </div>
                </div>

                {/* Sample Timeline Peek */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
                    <span>Day 1 · Estate & Ridge Circuit</span>
                    <span className="text-sky-600 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Interactive Map Ready
                    </span>
                  </div>
                  {[
                    { time: '10:30 AM', title: 'Arabica & Pepper Plantation Walk', tag: 'Estate' },
                    { time: '02:30 PM', title: 'Abbey Falls Rainforest Trail', tag: 'Nature' },
                    { time: '05:15 PM', title: 'Raja’s Seat Golden Sunset', tag: 'Viewpoint' },
                  ].map((stop) => (
                    <div
                      key={stop.title}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#F4F8FC] border border-slate-200/70"
                    >
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 bg-white px-2.5 py-1 rounded-lg border border-sky-100">
                          <Clock className="w-3 h-3" />
                          {stop.time}
                        </span>
                        <span className="text-sm font-semibold text-[#0B1F3A]">
                          {stop.title}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-slate-500 hidden sm:inline">
                        {stop.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
