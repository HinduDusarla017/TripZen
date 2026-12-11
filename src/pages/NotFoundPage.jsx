import { ArrowRight, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage({
  title = 'Page not found',
  message = 'We could not find the page you requested. Choose a destination below to continue planning.',
}) {
  return (
    <section className="pt-28 pb-20 bg-[#F4F8FC] min-h-[70vh] animate-page-enter">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-8 sm:p-12 text-center space-y-5">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Compass className="w-7 h-7" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
            TripZen
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1F3A]">
            {title}
          </h1>
          <p className="text-slate-600 max-w-xl mx-auto">{message}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              to="/explore"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0B1F3A] hover:bg-sky-500 text-white font-semibold transition-colors"
            >
              Explore destinations
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#F4F8FC] hover:bg-sky-50 border border-slate-200 text-[#0B1F3A] font-semibold transition-colors"
            >
              Return home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
