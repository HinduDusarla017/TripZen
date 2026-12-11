import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthFrame from '../components/AuthFrame';
import AuthPasswordField from '../components/AuthPasswordField';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../auth/AuthContext';
import { navigateThroughPortal } from '../auth/navigation';
import { getAuthErrorMessage } from '../firebase/authErrorMessage';
import { readTravelDNADraft } from '../auth/travelDNA';

export default function SignUpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    loading,
    authError,
    signInWithGoogle,
    createAccount,
    startPortalReveal,
    saveTravelDNAForCurrentUser,
  } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!loading && user && !submitting) {
      navigate('/', { replace: true });
      return;
    }
    if (loading || user) return;

    let completed = location.state?.travelDNA?.onboarding_completed === true;
    if (!completed) {
      try {
        completed = readTravelDNADraft()?.onboarding_completed === true;
      } catch {
        completed = false;
      }
    }
    if (!completed) {
      navigate('/onboarding', {
        replace: true,
        state: { from: location.state?.from },
      });
    }
  }, [loading, user, submitting, navigate, location.state]);

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    setFormError('');
    try {
      await signInWithGoogle();
      let authNotice = '';
      try {
        saveTravelDNAForCurrentUser(location.state?.travelDNA);
      } catch {
        authNotice =
          'You are signed in, but your Travel DNA could not be saved on this device.';
      }
      navigateThroughPortal(
        navigate,
        location.state?.from,
        startPortalReveal,
        authNotice ? { authNotice } : {}
      );
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (displayName.trim().length < 2) {
      setFormError('Enter a name with at least 2 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('The passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const warnings = await createAccount(
        displayName.trim(),
        email.trim(),
        password
      );
      try {
        saveTravelDNAForCurrentUser(location.state?.travelDNA);
      } catch {
        warnings.push(
          'Your account is ready, but your Travel DNA could not be saved on this device.'
        );
      }
      navigateThroughPortal(
        navigate,
        location.state?.from,
        startPortalReveal,
        warnings.length ? { authNotice: warnings.join(' ') } : {}
      );
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame>
      <section className="auth-card">
        <p className="auth-eyebrow">A new beginning</p>
        <h1 className="auth-title">Make room for somewhere new.</h1>
        <p className="auth-copy">
          Create your TripZen account and start planning around what matters to you.
        </p>

        {(formError || authError) && (
          <p role="alert" className="auth-message auth-message--error">
            {formError || authError}
          </p>
        )}

        <GoogleSignInButton
          onClick={handleGoogleSignIn}
          disabled={loading}
          busy={submitting}
        />

        <div className="auth-divider">
          <span>or create an account with email</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="signup-name" className="auth-label">
              Your name
            </label>
            <input
              id="signup-name"
              name="name"
              type="text"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              autoComplete="name"
              minLength={2}
              maxLength={80}
              required
              className="auth-input"
              placeholder="How should we address you?"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="signup-email" className="auth-label">
              Email address
            </label>
            <input
              id="signup-email"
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
            id="signup-password"
            label="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={6}
          />
          <AuthPasswordField
            id="signup-confirm-password"
            label="Confirm password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            minLength={6}
          />
          <p className="text-xs leading-5 text-[#71796B]">
            Use at least 6 characters. We’ll send a verification link to your email.
          </p>
          <button type="submit" className="auth-submit" disabled={loading || submitting}>
            {submitting ? 'Creating your account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="auth-inline-link"
          >
            Sign in
          </Link>
        </p>
      </section>
    </AuthFrame>
  );
}
