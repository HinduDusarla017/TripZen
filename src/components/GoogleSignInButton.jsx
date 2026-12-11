import { LoaderCircle } from 'lucide-react';

export default function GoogleSignInButton({ onClick, disabled, busy = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      className="inline-flex w-full items-center justify-center gap-3 rounded-xl border border-[#294536]/20 bg-white px-5 py-3.5 text-sm font-semibold text-[#202820] shadow-sm transition hover:border-[#294536]/40 hover:bg-[#FAF8F1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294536] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? (
        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-extrabold text-[#4285F4]"
        >
          G
        </span>
      )}
      {busy ? 'Connecting to Google…' : 'Continue with Google'}
    </button>
  );
}
