import { useEffect, useRef } from 'react';
import {
  Building2,
  Camera,
  Clock,
  Compass,
  Crown,
  Gem,
  Heart,
  Home,
  Landmark,
  Leaf,
  Mountain,
  Route,
  SlidersHorizontal,
  Sparkles,
  Trees,
  UserRound,
  Users,
  Utensils,
  Wallet,
  Waves,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const QUESTIONS = [
  {
    field: 'destination_interests',
    title: 'What kind of places make you happy?',
    hint: 'Choose all that call to you.',
    multiple: true,
    options: [
      { value: 'Mountains', icon: Mountain },
      { value: 'Beaches', icon: Waves },
      { value: 'Nature and Forests', icon: Trees },
      { value: 'Heritage and Culture', icon: Landmark },
      { value: 'City Escapes', icon: Building2 },
      { value: 'Hidden Gems', icon: Gem },
    ],
  },
  {
    field: 'travel_personality',
    title: "What's your travel personality?",
    hint: 'Pick the moods that feel like you.',
    multiple: true,
    options: [
      { value: 'Adventure Seeker', icon: Compass },
      { value: 'Peace and Relaxation', icon: Leaf },
      { value: 'Food Explorer', icon: Utensils },
      { value: 'Photography Lover', icon: Camera },
      { value: 'Spontaneous Explorer', icon: Sparkles },
      { value: 'Culture Enthusiast', icon: Landmark },
    ],
  },
  {
    field: 'travel_companions',
    title: 'Who do you usually travel with?',
    hint: 'Select all that are part of your travel stories.',
    multiple: true,
    options: [
      { value: 'Solo', icon: UserRound },
      { value: 'Friends', icon: Users },
      { value: 'Partner', icon: Heart },
      { value: 'Family', icon: Home },
      { value: 'Groups', icon: Users },
    ],
  },
  {
    field: 'budget_style',
    title: "What's your preferred travel budget?",
    hint: 'A guide, not a limit. You can set a trip budget later.',
    multiple: false,
    options: [
      { value: 'Budget Friendly', icon: Wallet },
      { value: 'Balanced', icon: SlidersHorizontal },
      { value: 'Premium', icon: Crown },
      { value: 'Flexible', icon: Sparkles },
    ],
  },
  {
    field: 'travel_pace',
    title: 'How do you like to explore?',
    hint: 'Choose the pace that makes a trip feel right.',
    multiple: false,
    options: [
      { value: 'Slow and Peaceful', icon: Clock },
      { value: 'Balanced Exploration', icon: Route },
      { value: 'Packed with Activities', icon: Zap },
      { value: 'Surprise Me', icon: Sparkles },
    ],
  },
];

export default function TravelDNAQuestionnaire({
  answers,
  step,
  editing = false,
  postLogin = false,
  message = '',
  onAnswer,
  onBack,
  onContinue,
  onSkip,
  onSkipAll,
  onContinueWithoutSaving,
}) {
  const titleRef = useRef(null);
  const Container = editing || postLogin ? 'div' : 'main';
  const question = QUESTIONS[step];
  const selectedValues = question.multiple
    ? answers[question.field]
    : [answers[question.field]].filter(Boolean);

  useEffect(() => {
    titleRef.current?.focus();
  }, [step]);

  return (
    <Container className="travel-dna-page min-h-screen bg-[#F4F0E6] px-4 py-6 text-[#202820] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-7 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#526B53] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#294536]"
          >
            <span aria-hidden="true">←</span> TripZen
          </Link>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7B8275]">
            {editing
              ? 'Profile preferences'
              : postLogin
                ? 'Welcome to TripZen'
                : 'Before you begin'}
          </span>
        </div>

        <section className="rounded-[1.75rem] border border-[#294536]/12 bg-[#FCFBF7] p-5 shadow-[0_24px_70px_-45px_rgba(32,40,32,0.5)] sm:p-9">
          <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A8059]">
                Your Travel DNA
              </p>
              <h1 className="font-editorial text-3xl leading-tight tracking-[-0.03em] text-[#294536] sm:text-4xl">
                A few things about your kind of journey.
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#687264]">
                {editing
                  ? 'Tune these preferences whenever your travel mood changes.'
                  : postLogin
                    ? 'A few optional details help tailor your first recommendations.'
                    : 'Five quick, optional choices help TripZen suggest journeys that feel more like you.'}
              </p>
            </div>
            <span className="shrink-0 text-xs font-semibold tracking-wide text-[#687264]">
              Question {step + 1} of {QUESTIONS.length}
            </span>
          </div>

          <div
            className="mb-7 h-1.5 overflow-hidden rounded-full bg-[#E8E6DC]"
            role="progressbar"
            aria-label="Travel DNA progress"
            aria-valuemin={0}
            aria-valuemax={QUESTIONS.length}
            aria-valuenow={step + 1}
          >
            <div
              className="h-full rounded-full bg-[#849577] transition-[width] duration-500 ease-out"
              style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          {message && (
            <p role="status" className="mb-5 rounded-xl bg-[#F3E9E1] px-4 py-3 text-sm text-[#72553E]">
              {message}
            </p>
          )}

          <fieldset key={question.field} className="travel-dna-question">
            <legend
              ref={titleRef}
              tabIndex={-1}
              className="font-editorial text-2xl leading-snug text-[#294536] focus:outline-none sm:text-[1.8rem]"
            >
              {question.title}
            </legend>
            <p className="mb-5 mt-2 text-sm text-[#778071]">{question.hint}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {question.options.map(({ value, icon: Icon }) => {
                const selected = selectedValues.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onAnswer(question.field, value, question.multiple)}
                    className={`travel-dna-option group flex min-h-[6.25rem] flex-col items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition duration-200 sm:min-h-[7rem] sm:p-4 ${
                      selected
                        ? 'border-[#526B53] bg-[#E9EDE4] text-[#294536] shadow-sm'
                        : 'border-[#294536]/12 bg-white text-[#4C5749] hover:border-[#849577]/70 hover:bg-[#F8F7F1]'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        selected
                          ? 'bg-[#294536] text-[#F4F0E6]'
                          : 'bg-[#F1F0E8] text-[#718064]'
                      }`}
                    >
                      <Icon className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold leading-snug">{value}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 min-h-5 text-xs text-[#8A8F83]" aria-live="polite">
              {question.multiple
                ? `${selectedValues.length} selected · choose any that fit`
                : selectedValues.length
                  ? 'One selected · select again to clear'
                  : 'Optional · choose one or skip'}
            </p>
          </fieldset>

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#294536]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                disabled={step === 0}
                className="travel-dna-secondary"
              >
                Back
              </button>
              <button type="button" onClick={onSkip} className="travel-dna-secondary">
                Skip question
              </button>
              {!editing && (
                <button type="button" onClick={onSkipAll} className="travel-dna-text-button">
                  Skip all
                </button>
              )}
            </div>
            <button type="button" onClick={onContinue} className="travel-dna-primary">
              {editing
                ? step === QUESTIONS.length - 1
                  ? 'Save preferences'
                  : 'Continue'
                : postLogin
                  ? step === QUESTIONS.length - 1
                    ? 'Save preferences'
                    : 'Continue'
                : step === QUESTIONS.length - 1
                  ? 'Continue to sign up'
                  : 'Continue'}
            </button>
          </div>
          {postLogin && message && (
            <button
              type="button"
              onClick={onContinueWithoutSaving}
              className="mt-4 w-full text-center text-xs font-semibold text-[#526B53] underline underline-offset-4 hover:text-[#294536] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294536]"
            >
              Continue without saving
            </button>
          )}
        </section>
        {!editing && !postLogin && (
          <p className="mt-4 text-center text-xs text-[#7B8275]">
            You can skip any answer now and update your Travel DNA from your profile later.
          </p>
        )}
      </div>
    </Container>
  );
}
