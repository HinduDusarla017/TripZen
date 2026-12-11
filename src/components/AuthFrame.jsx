import { Compass, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AuthFrame({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F4F0E6] text-[#202820]">
      <header className="flex items-center justify-between border-b border-[#294536]/10 px-5 py-5 sm:px-8 lg:px-12">
        <Link to="/" className="inline-flex items-center gap-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#294536]">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#294536] text-[#F4F0E6]">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-display text-lg font-bold tracking-tight text-[#294536]">
              TripZen
            </span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-[#66745F]">
              Discover smarter. Travel better.
            </span>
          </span>
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-[#294536] transition-colors hover:bg-[#294536]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294536]"
        >
          Back to portal
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        {children}
      </main>
      <footer className="px-5 py-5 text-center text-xs text-[#64705E] sm:px-8">
        A thoughtful way to find your next story.
      </footer>
    </div>
  );
}
