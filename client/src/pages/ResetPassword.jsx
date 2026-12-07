import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, LifeBuoy } from 'lucide-react';
import { resetPassword } from '../api/auth';
import { getErrorMessage, getFieldErrors } from '../api/client';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (password.length < 8 || password.length > 72) next.password = 'Use 8–72 characters.';
    if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    setServerError('');
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await resetPassword(token, password);
      navigate('/login', {
        replace: true,
        state: { message: 'Password updated. You can now sign in.' },
      });
    } catch (requestError) {
      setServerError(getErrorMessage(requestError));
      setErrors(
        Object.fromEntries(getFieldErrors(requestError).map((item) => [item.field, item.message])),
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
          <h1>Choose a new password</h1>
          <p>This link works once and expires after 15 minutes.</p>
        </div>
        {serverError && (
          <div className="form-server-error" role="alert">
            {serverError}
          </div>
        )}
        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="password">New password</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={!!errors.password}
            />
            {errors.password && <small className="field-error">{errors.password}</small>}
          </div>
          <div className="field">
            <label htmlFor="confirmPassword">Confirm new password</label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              aria-invalid={!!errors.confirmPassword}
            />
            {errors.confirmPassword && (
              <small className="field-error">{errors.confirmPassword}</small>
            )}
          </div>
          <button className="button button-primary auth-submit" disabled={busy}>
            {busy ? (
              'Updating…'
            ) : (
              <>
                Update password <ArrowRight size={17} />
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
