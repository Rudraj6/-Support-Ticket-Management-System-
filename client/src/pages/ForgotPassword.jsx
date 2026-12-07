import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LifeBuoy } from 'lucide-react';
import { requestPasswordReset } from '../api/auth';
import { getErrorMessage, getFieldErrors } from '../api/client';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setFieldError('');
    setMessage('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      const response = await requestPasswordReset(email);
      setMessage(response.data.data.message);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setFieldError(
        getFieldErrors(requestError).find((item) => item.field === 'email')?.message || '',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link to="/login" className="brand auth-brand">
        <span className="brand-mark">
          <LifeBuoy size={19} />
        </span>
        <span>
          support<span className="brand-light">desk</span>
        </span>
      </Link>
      <section className="auth-card">
        <div className="auth-welcome">
          <span className="eyebrow">Account recovery</span>
          <h1>Forgot your password?</h1>
          <p>Enter your account email and we’ll send a one-time reset link.</p>
        </div>
        {error && (
          <div className="form-server-error" role="alert">
            {error}
          </div>
        )}
        {message && (
          <div className="form-success" role="status">
            {message}
          </div>
        )}
        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              aria-invalid={!!fieldError}
            />
            {fieldError && <small className="field-error">{fieldError}</small>}
          </div>
          <button className="button button-primary auth-submit" disabled={busy}>
            {busy ? (
              'Sending…'
            ) : (
              <>
                Send reset link <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
        <p className="auth-switch">
          <Link to="/login">Back to sign in</Link>
        </p>
      </section>
      <p className="auth-footer">A clear path from problem to solution.</p>
    </main>
  );
}
