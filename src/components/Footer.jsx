import { Link } from 'react-router-dom';
import { Compass, MapPin, Mail, ArrowUpRight, Sparkles } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display text-xl font-extrabold text-white tracking-tight">
                  Trip<span className="text-sky-400">Zen</span>
                </span>
                <p className="text-[11px] uppercase tracking-widest text-sky-300/80 font-medium">
                  Discover Smarter. Travel Better.
                </p>
              </div>
            </Link>
            <p className="text-sm text-slate-300/85 leading-relaxed max-w-sm">
              Personalized Indian travel discovery and smart itinerary intelligence built around your
              budget, pace, and sense of wonder.
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              Built for modern Indian explorers · Team Code_Trio
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-display text-sm font-semibold text-white tracking-wide uppercase">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-sky-300 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-sky-300 transition-colors">
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link to="/planner" className="hover:text-sky-300 transition-colors">
                  AI Trip Planner
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-sky-300 transition-colors">
                  About TripZen
                </Link>
              </li>
            </ul>
          </div>

          {/* Curated Destinations */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-display text-sm font-semibold text-white tracking-wide uppercase">
              Featured Journeys
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/itinerary/araku-valley"
                  className="inline-flex items-center gap-1.5 hover:text-sky-300 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  Araku Valley, Andhra Pradesh
                </Link>
              </li>
              <li>
                <Link
                  to="/itinerary/hampi"
                  className="inline-flex items-center gap-1.5 hover:text-sky-300 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  Hampi, Karnataka
                </Link>
              </li>
              <li>
                <Link
                  to="/itinerary/coorg"
                  className="inline-flex items-center gap-1.5 hover:text-sky-300 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  Coorg, Western Ghats
                </Link>
              </li>
              <li>
                <Link
                  to="/itinerary/udaipur"
                  className="inline-flex items-center gap-1.5 hover:text-sky-300 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  Udaipur, Rajasthan
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Action */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-display text-sm font-semibold text-white tracking-wide uppercase">
              Start Your Trip
            </h4>
            <p className="text-sm text-slate-300/80 leading-relaxed">
              Ready to swap guesswork for a tailored rupee-smart itinerary?
            </p>
            <Link
              to="/planner"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold transition-all shadow-lg shadow-sky-950/30"
            >
              Launch Trip Planner
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
              <Mail className="w-3.5 h-3.5 text-sky-400" />
              hello@tripzen.travel
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {CURRENT_YEAR} TripZen. All rights reserved. Designed by Team Code_Trio.</p>
          <p className="text-slate-400/90">
            Discover Smarter. Travel Better.
          </p>
        </div>
      </div>
    </footer>
  );
}
