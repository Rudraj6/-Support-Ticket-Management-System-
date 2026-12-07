import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LifeBuoy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../api/client';

export default function AuthForm({ mode }) {
  const isLogin = mode === 'login';
  const { login, register, authMessage, clearAuthMessage } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(authMessage);
  const [busy, setBusy] = useState(false);

  function validate() {
    const next = {};
    if (!isLogin && values.name.trim().length < 2)
      next.name = 'Name must contain at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      next.email = 'Enter a valid email address.';
    if (
      (!isLogin && (values.password.length < 8 || values.password.length > 72)) ||
      (isLogin && !values.password)
    )
      next.password = isLogin ? 'Password is required.' : 'Password must be 8–72 characters.';
    return next;
  }
  async function submit(event) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setServerError('');
    clearAuthMessage();
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      if (isLogin) {
        const user = await login({ email: values.email, password: values.password });
        toast(`Welcome back, ${user.name.split(' ')[0]}.`);
        navigate(user.role === 'admin' ? '/admin' : location.state?.from || '/dashboard', {
          replace: true,
        });
      } else {
        await register(values);
        const user = await login({ email: values.email, password: values.password });
        toast('Your account is ready.');
        navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (error) {
      setServerError(getErrorMessage(error));
      setErrors(
        Object.fromEntries(getFieldErrors(error).map((item) => [item.field, item.message])),
      );
    } finally {
      setBusy(false);
    }
  }
  function change(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    setServerError('');
    clearAuthMessage();
  }

  return (
    <main className="auth-page">
      <Link to="/" className="brand auth-brand">
        <span className="brand-mark">
          <LifeBuoy size={19} />
        </span>
        <span>
          support<span className="brand-light">desk</span>
        </span>
      </Link>
      <section className="auth-card">
        <div className="auth-welcome">
          <span className="eyebrow">{isLogin ? 'Your support space' : 'Get started'}</span>
          <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
          <p>
            {isLogin
              ? 'Sign in to see your support requests.'
              : 'A few details and we’ll be ready to help.'}
          </p>
        </div>
        {serverError && (
          <div className="form-server-error" role="alert">
            {serverError}
          </div>
        )}
        <form onSubmit={submit} noValidate>
          {!isLogin && (
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                autoComplete="name"
                autoFocus
                value={values.name}
                onChange={(event) => change('name', event.target.value)}
                placeholder="e.g. Jordan Lee"
                aria-invalid={!!errors.name}
              />
              {errors.name && <small className="field-error">{errors.name}</small>}
            </div>
          )}
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus={isLogin}
              value={values.email}
              onChange={(event) => change('email', event.target.value)}
              placeholder="you@example.com"
              aria-invalid={!!errors.email}
            />
            {errors.email && <small className="field-error">{errors.email}</small>}
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={values.password}
              onChange={(event) => change('password', event.target.value)}
              placeholder={isLogin ? 'Enter your password' : 'At least 8 characters'}
              aria-invalid={!!errors.password}
            />
            {errors.password && <small className="field-error">{errors.password}</small>}
            {!isLogin && <small className="field-hint">Use at least 8 characters.</small>}
          </div>
          {isLogin && (
            <p className="forgot-password-link">
              <Link to="/forgot-password">Forgot password?</Link>
            </p>
          )}
          <button className="button button-primary auth-submit" disabled={busy}>
            {busy ? (
              'Please wait…'
            ) : (
              <>
                {isLogin ? 'Sign in' : 'Create account'}
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
        <p className="auth-switch">
          {isLogin ? 'New to Support Desk?' : 'Already have an account?'}{' '}
          <Link to={isLogin ? '/register' : '/login'}>
            {isLogin ? 'Create an account' : 'Sign in'}
          </Link>
        </p>
      </section>
      <p className="auth-footer">A clear path from problem to solution.</p>
    </main>
  );
}
