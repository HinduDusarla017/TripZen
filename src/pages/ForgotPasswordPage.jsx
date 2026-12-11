import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthFrame from '../components/AuthFrame';
import { useAuth } from '../auth/AuthContext';
import { getAuthErrorMessage } from '../firebase/authErrorMessage';

export default function ForgotPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && user) navigate('/', { replace: true });
  }, [loading, user, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    setMessage('');
    setError('');
    try {
      await sendPasswordReset(email.trim());
      setMessage('If an account exists for this address, a reset email will arrive shortly.');
    } catch (requestError) {
      if (requestError?.code === 'auth/user-not-found') {
        setMessage('If an account exists for this address, a reset email will arrive shortly.');
      } else {
        setError(getAuthErrorMessage(requestError));
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthFrame>
      <section className="auth-card">
        <p className="auth-eyebrow">Account access</p>
        <h1 className="auth-title">Let’s get you back in.</h1>
        <p className="auth-copy">
          Enter your email and we’ll send a password reset link if an account is registered.
        </p>
        {message && (
          <p role="status" className="auth-message auth-message--success">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="auth-message auth-message--error">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="reset-email" className="auth-label">
              Email address
            </label>
            <input
              id="reset-email"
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
          <button type="submit" className="auth-submit" disabled={loading || sending}>
            {sending ? 'Sending reset link…' : 'Send reset link'}
          </button>
        </form>
        <p className="auth-switch">
          Remembered it?{' '}
          <Link
            to="/login"
            state={location.state}
            className="auth-inline-link"
          >
            Return to sign in
          </Link>
        </p>
      </section>
    </AuthFrame>
  );
}
