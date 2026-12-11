import { useState } from 'react';
import { LoaderCircle, MailCheck } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { getAuthErrorMessage } from '../firebase/authErrorMessage';

export default function EmailVerificationBanner() {
  const { user, sendVerificationEmail, refreshUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!user?.email || user.emailVerified) return null;

  const resend = async () => {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      await sendVerificationEmail();
      setMessage('Verification email sent. Check your inbox.');
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const refresh = async () => {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const currentUser = await refreshUser();
      setMessage(
        currentUser?.emailVerified
          ? 'Email verified. You are all set.'
          : 'Not verified yet. Open the email link, then check again.'
      );
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="flex flex-col gap-3 border-b border-[#C5A572]/35 bg-[#F6F0E4] px-5 py-3 text-sm text-[#544B3B] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-14">
      <p className="flex items-start gap-2 leading-5">
        <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7845]" aria-hidden="true" />
        <span>
          Verify <strong>{user.email}</strong> to confirm your TripZen account.
          {(message || error) && (
            <span className={`block text-xs ${error ? 'text-rose-700' : 'text-[#526B53]'}`} role={error ? 'alert' : 'status'}>
              {error || message}
            </span>
          )}
        </span>
      </p>
      <div className="flex shrink-0 items-center gap-2 pl-6 sm:pl-0">
        <button
          type="button"
          onClick={resend}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#294536]/20 px-3 py-1.5 text-xs font-semibold text-[#294536] transition hover:bg-white disabled:opacity-60"
        >
          {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null}
          Resend email
        </button>
        <button
          type="button"
          onClick={refresh}
          disabled={busy}
          className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#66745F] transition hover:bg-white/70 disabled:opacity-60"
        >
          I’ve verified
        </button>
      </div>
    </aside>
  );
}
