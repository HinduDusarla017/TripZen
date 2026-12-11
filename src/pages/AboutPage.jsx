import { Link } from 'react-router-dom';
import { Compass, Sparkles, MapPin, Wallet, ArrowRight, ShieldCheck, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="pt-20 bg-[#F4F8FC] min-h-screen animate-page-enter">
      {/* Hero Banner */}
      <section className="bg-[#0B1F3A] text-white py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-sky-300 text-xs font-semibold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            About TripZen
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Discover Smarter. Travel Better.
          </h1>
          <p className="text-slate-300 text-base sm:text-xl max-w-3xl leading-relaxed">
            TripZen was crafted to replace cluttered travel blogs and rigid tour packages with calm,
            preference-driven journeys designed around real Indian routes, rupees, and travel styles.
          </p>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Sparkles,
              title: 'Personalization First',
              desc: 'We start with your curiosity, dates, and group dynamics—not sponsored hotel lists.',
            },
            {
              icon: Wallet,
              title: 'Rupee Transparency',
              desc: 'Realistic estimates in INR spanning stays, local trains, cabs, food, and entry fees.',
            },
            {
              icon: MapPin,
              title: 'Geography That Flows',
              desc: 'Curated itineraries show selected waypoints on OpenStreetMap; connecting lines are not road directions.',
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white rounded-3xl p-7 border border-slate-200/90 shadow-sm space-y-3"
              >
                <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">{pillar.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Team Code_Trio Story */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5" />
              Team Code_Trio
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              Designed with human empathy & modern web craft
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Built by Team <strong className="text-[#0B1F3A]">Code_Trio</strong>, TripZen reimagines
              how students, solo explorers, families, and senior travellers plan regional getaways—combining
              editorial storytelling with practical mapping and budget clarity.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 pt-1">
              <ShieldCheck className="w-4 h-4 text-sky-500" />
              Curated itinerary details are planning suggestions. Confirm routes, opening hours, and availability before travel.
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-col gap-3 bg-[#F4F8FC] p-6 rounded-2xl border border-slate-200/70">
            <p className="font-display text-lg font-bold text-[#0B1F3A]">
              Ready to test TripZen?
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
              Launch the AI Trip Planner or browse our handpicked destination guides.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/planner"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1F3A] hover:bg-sky-500 text-white text-sm font-semibold transition-colors"
              >
                Start Planning
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-200 hover:border-sky-300 text-[#0B1F3A] text-sm font-semibold transition-colors"
              >
                Explore Places
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
