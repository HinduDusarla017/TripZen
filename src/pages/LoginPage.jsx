import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthFrame from '../components/AuthFrame';
import AuthPasswordField from '../components/AuthPasswordField';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../auth/AuthContext';
import {
  getSafeReturnPath,
  navigateThroughPortal,
} from '../auth/navigation';
import { getAuthErrorMessage } from '../firebase/authErrorMessage';
import { readUserTravelDNA } from '../auth/travelDNA';

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    loading,
    authError,
    signInWithGoogle,
    signInWithEmail,
    startPortalReveal,
  } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [signInError, setSignInError] = useState('');
  const returnPath = getSafeReturnPath(location.state?.from);

  useEffect(() => {
    if (!loading && user && !submitting) {
      navigate(returnPath, { replace: true });
    }
  }, [loading, user, submitting, navigate, returnPath]);

  const completeSignIn = (credential) => {
    let hasSavedPreferences = false;
    try {
      hasSavedPreferences =
        readUserTravelDNA(credential.user.uid)?.onboarding_completed === true;
    } catch {
      hasSavedPreferences = false;
    }

    if (!hasSavedPreferences) {
      const returnTo =
        location.state?.from?.pathname === '/profile/preferences'
          ? undefined
          : location.state?.from;
      navigateThroughPortal(
        navigate,
        { pathname: '/profile/preferences' },
        startPortalReveal,
        { firstLogin: true, returnTo }
      );
      return;
    }

    navigateThroughPortal(navigate, location.state?.from, startPortalReveal);
  };

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    setSignInError('');
    try {
      const credential = await signInWithGoogle();
      completeSignIn(credential);
    } catch (error) {
      setSignInError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSignIn = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setSignInError('');
    try {
      const credential = await signInWithEmail(email.trim(), password);
      completeSignIn(credential);
    } catch (error) {
      setSignInError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame>
      <section className="auth-card">
        <p className="auth-eyebrow">Welcome back</p>
        <h1 className="auth-title">Your next story is closer.</h1>
        <p className="auth-copy">
          Sign in to return to your TripZen journeys.
        </p>

        {(signInError || authError) && (
          <p role="alert" className="auth-message auth-message--error">
            {signInError || authError}
          </p>
        )}

        <GoogleSignInButton
          onClick={handleGoogleSignIn}
          disabled={loading}
          busy={submitting}
        />

        <div className="auth-divider">
          <span>or continue with email</span>
        </div>

        <form onSubmit={handleEmailSignIn} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="signin-email" className="auth-label">
              Email address
            </label>
            <input
              id="signin-email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              className="auth-input"
              placeholder="you@example.com"
            />
          </div>
          <AuthPasswordField
            id="signin-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
          />
          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              state={location.state}
              className="text-sm font-semibold text-[#526B53] underline decoration-[#A4B397] underline-offset-4 hover:text-[#294536] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294536]"
            >
              Forgot password?
            </Link>
          </div>
          <button type="submit" className="auth-submit" disabled={loading || submitting}>
            {submitting ? 'Signing in…' : 'Sign in with email'}
          </button>
        </form>

        <p className="auth-switch">
          New to TripZen?{' '}
          <Link
            to="/onboarding"
            state={{ from: location.state?.from }}
            className="auth-inline-link"
          >
            Create an account
          </Link>
        </p>
      </section>
    </AuthFrame>
  );
}
