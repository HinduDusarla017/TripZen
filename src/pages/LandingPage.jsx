import { ArrowDown, ArrowRight, Compass, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import HorizonPortal from '../components/HorizonPortal';

const CURRENT_YEAR = new Date().getFullYear();

const BENEFITS = [
  {
    number: '01',
    title: 'Discovery that feels personal',
    copy: 'Find places shaped around your pace, interests and the people you travel with.',
  },
  {
    number: '02',
    title: 'A budget with breathing room',
    copy: 'See thoughtful group estimates before you turn a daydream into a departure.',
  },
  {
    number: '03',
    title: 'Journeys made with intelligence',
    copy: 'Let AI connect the details into a practical itinerary, ready for your own edits.',
  },
];

export default function LandingPage() {
  const location = useLocation();
  const from = location.state?.from;
  const authState = from ? { from } : undefined;

  return (
    <div className="min-h-screen overflow-hidden bg-[#F4F0E6] text-[#202820]">
      <header className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-14">
        <Link
          to="/"
          className="inline-flex items-center gap-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#294536]"
          aria-label="TripZen home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A572]/55 text-[#294536]">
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

        <nav aria-label="Account" className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/login"
            state={authState}
            className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#294536] transition-colors hover:bg-[#294536]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294536]"
          >
            Sign in
          </Link>
          <Link
            to="/onboarding"
            state={authState}
            className="rounded-full bg-[#294536] px-4 py-2.5 text-sm font-semibold text-[#F4F0E6] shadow-sm transition hover:bg-[#20382B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294536] sm:px-5"
          >
            Sign up
          </Link>
        </nav>
      </header>

      <main>
        <section className="relative mx-auto grid max-w-[1440px] items-center gap-8 px-5 pb-12 pt-5 sm:px-8 sm:pb-16 lg:min-h-[690px] lg:grid-cols-[0.95fr_1.05fr] lg:gap-4 lg:px-14 lg:pb-20 lg:pt-0">
          <div className="relative z-10 max-w-2xl py-8 lg:py-12">
            <p className="mb-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#66745F]">
              <Sparkles className="h-4 w-4 text-[#A88756]" aria-hidden="true" />
              A more considered way to travel
            </p>
            <h1 className="font-editorial max-w-[12ch] text-[clamp(3.2rem,7.2vw,6.6rem)] leading-[0.98] tracking-[-0.045em] text-[#294536]">
              Somewhere, your next story awaits.
            </h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-[#596456] sm:text-lg sm:leading-8">
              You bring the curiosity. We find the destination.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/onboarding"
                state={authState}
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[#294536] px-6 py-3 text-sm font-semibold text-[#F4F0E6] shadow-[0_8px_24px_-12px_rgba(41,69,54,0.65)] transition hover:-translate-y-0.5 hover:bg-[#20382B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294536]"
              >
                Create your account
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <a
                href="#how-it-helps"
                className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[#586452] transition hover:text-[#294536] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294536]"
              >
                Discover TripZen
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-6 text-xs text-[#7B8275]">
              Sign in with Google or email. No trip details needed to begin.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[570px] lg:-mr-4">
            <HorizonPortal />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-36 top-12 h-[28rem] w-[28rem] rounded-full border border-[#A4B397]/20"
          />
        </section>

        <section
          id="how-it-helps"
          className="border-y border-[#294536]/12 bg-[#F8F6EF] scroll-mt-8"
        >
          <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
            <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B7655]">
                  The way there, made clearer
                </p>
                <h2 className="font-editorial mt-3 max-w-xl text-3xl leading-tight text-[#294536] sm:text-4xl">
                  Less tab-hopping. More looking forward.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-6 text-[#687264]">
                A little intelligence for the practical details, so the anticipation stays yours.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3 md:gap-7">
              {BENEFITS.map((benefit, index) => (
                <article
                  key={benefit.number}
                  className={`grid grid-cols-[2.5rem_1fr] gap-3 border-t border-[#294536]/20 pt-5 ${
                    index > 0 ? 'md:border-l md:border-t-0 md:pl-7 md:pt-0' : ''
                  }`}
                >
                  <span className="text-xs font-semibold tracking-wider text-[#A88756]">
                    {benefit.number}
                  </span>
                  <div>
                    <h3 className="font-editorial text-xl leading-snug text-[#294536]">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#687264]">
                      {benefit.copy}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1440px] flex-col gap-5 px-5 py-7 text-xs text-[#687264] sm:px-8 md:flex-row md:items-center md:justify-between lg:px-14">
        <Link to="/" className="font-display font-bold tracking-tight text-[#294536]">
          TripZen <span className="font-normal text-[#8A8F83]">· Discover smarter. Travel better.</span>
        </Link>
        <p className="max-w-3xl leading-5">
          Portal photographs: <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Koh_Mak_(island),_Thailand,_Palms_on_the_beach_2.jpg" target="_blank" rel="noreferrer">beach</a> and <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Gokyo_Lakes,_Taujung_Tsho_in_fog,_Nepal,_Himalayas.jpg" target="_blank" rel="noreferrer">Himalayas</a> by Vyacheslav Argenberg; <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Waterfall_1_Dirfi,_forest.jpg" target="_blank" rel="noreferrer">forest</a> by Stathis floros; <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:A_Landscape_from_Hemakutta_Hill,_Hampi.jpg" target="_blank" rel="noreferrer">Hampi</a> by Pveckhardt. <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> / <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Images resized, cropped in display and converted to WebP.
        </p>
        <span>© {CURRENT_YEAR} TripZen</span>
      </footer>
    </div>
  );
}
