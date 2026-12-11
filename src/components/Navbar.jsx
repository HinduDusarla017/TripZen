import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Compass, Menu, X, ArrowRight } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const useTransparent = isHome && !scrolled && !mobileOpen;

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Explore', to: '/explore' },
    { label: 'AI Trip Planner', to: '/planner' },
    { label: 'About', to: '/about' },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        useTransparent
          ? 'bg-gradient-to-b from-[#071426]/65 to-transparent py-4'
          : 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_4px_24px_-8px_rgba(11,31,58,0.08)] py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group focus:outline-none">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
              useTransparent
                ? 'bg-white/15 backdrop-blur-md border border-white/25 text-sky-300 group-hover:bg-sky-500 group-hover:text-white group-hover:border-sky-400'
                : 'bg-[#0B1F3A] text-sky-400 shadow-sm group-hover:bg-sky-500 group-hover:text-white'
            }`}
          >
            <Compass className="w-5 h-5 transition-transform duration-500 group-hover:rotate-45" />
          </div>
          <div className="flex flex-col">
            <span
              className={`font-display text-xl font-extrabold tracking-tight leading-none transition-colors ${
                useTransparent ? 'text-white' : 'text-[#0B1F3A]'
              }`}
            >
              Trip<span className={useTransparent ? 'text-sky-300' : 'text-sky-500'}>Zen</span>
            </span>
            <span
              className={`text-[10px] font-medium tracking-wider uppercase mt-0.5 transition-colors ${
                useTransparent ? 'text-sky-100/80' : 'text-slate-500'
              }`}
            >
              Discover Smarter
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  useTransparent
                    ? isActive
                      ? 'bg-white/20 text-white backdrop-blur-sm'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                    : isActive
                    ? 'bg-sky-50 text-sky-600 font-semibold'
                    : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100/80'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/planner"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
              useTransparent
                ? 'bg-sky-500 hover:bg-sky-400 text-white shadow-lg shadow-sky-950/30'
                : 'bg-[#0B1F3A] hover:bg-sky-500 text-white shadow-sm hover:shadow-md'
            }`}
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className={`md:hidden p-2 rounded-xl transition-colors ${
            useTransparent
              ? 'text-white hover:bg-white/15'
              : 'text-[#0B1F3A] hover:bg-slate-100'
          }`}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 shadow-xl px-4 pt-3 pb-6 space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sky-50 text-sky-600 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2">
            <Link
              to="/planner"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-sky-500 transition-colors"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
