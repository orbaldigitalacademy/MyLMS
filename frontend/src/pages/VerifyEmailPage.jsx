import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, GraduationCap } from 'lucide-react';
import api from '../services/api';
import {
  PublicResend,
  safeDestination,
} from '../components/VerificationControls';

export default function VerifyEmailPage() {
  const location = useLocation();
  const { token, next } = useMemo(() => {
    const query = new URLSearchParams(location.search);
    const fragment = new URLSearchParams(location.hash.slice(1));
    return {
      token: fragment.get('token') || query.get('token'),
      next: safeDestination(fragment.get('next') || query.get('next')),
    };
  }, [location]);
  const [step, setStep] = useState('loading'),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const [password, setPassword] = useState(''),
    [confirm, setConfirm] = useState(''),
    [show, setShow] = useState(false);
  useEffect(() => {
    let active = true;
    setStep('loading');
    setError('');
    setPassword('');
    setConfirm('');
    // Keep the invitation out of the visible URL and of future history entries.
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname,
    );
    if (!token) {
      setStep('invalid');
      return;
    }
    api
      .post('/auth/verification-info', { token })
      .then(({ data }) => {
        if (active) setStep(data.password_required ? 'setup' : 'verify');
      })
      .catch((e) => {
        if (active) setStep(e.response?.status === 400 ? 'invalid' : 'offline');
      });
    return () => {
      active = false;
    };
  }, [token]);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    if (step === 'setup') {
      if (
        !password.trim() ||
        Array.from(password).length < 12 ||
        new TextEncoder().encode(password).length > 72
      ) {
        setError('Use at least 12 characters and at most 72 UTF-8 bytes.');
        return;
      }
      if (password !== confirm) {
        setError('The passwords do not match.');
        return;
      }
    }
    setBusy(true);
    try {
      const { data } = await api.post(
        '/auth/verify-email',
        step === 'setup' ? { token, new_password: password } : { token },
      );
      setPassword('');
      setConfirm('');
      if (data.sign_in_required) {
        setStep('done');
        return;
      }
      if (!data.access_token) throw new Error();
      localStorage.setItem('token', data.access_token);
      localStorage.removeItem('admin_token');
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.replace(next);
    } catch (e) {
      const detail = e.response?.data?.detail;
      if (
        e.response?.status === 400 &&
        typeof detail === 'string' &&
        detail.includes('link')
      ) {
        setStep('invalid');
        setPassword('');
        setConfirm('');
      } else
        setError(
          typeof detail === 'string'
            ? detail
            : 'Unable to confirm activation. Check your connection or try signing in.',
        );
    } finally {
      setBusy(false);
    }
  }
  const heading = {
    loading: 'Checking your link…',
    setup: 'Set your password',
    verify: 'Verify your email',
    done: 'Account activated',
    invalid: 'Request a fresh link',
    offline: 'Unable to check the link',
  }[step];
  const login = '/login?next=' + encodeURIComponent(next);
  return (
    <div className="oda-activation">
      <main className="oda-box">
        <div className="oda-brand">
          <GraduationCap size={26} />
          Orbal Digital Academy
        </div>
        <h1>{heading}</h1>
        {step === 'done' && (
          <p className="oda-success" role="status">
            <CheckCircle2 size={20} />
            Your email is verified. Sign in with your new password.
          </p>
        )}
        {step === 'invalid' && (
          <>
            <p>
              This link is missing, expired or already used. If you have already
              activated your account, sign in.
            </p>
            <PublicResend expanded next={next} />
          </>
        )}
        {step === 'offline' && (
          <p>Check your connection and reopen the original email link.</p>
        )}
        {(step === 'setup' || step === 'verify') && (
          <form onSubmit={submit} className="oda-setup">
            {step === 'setup' ? (
              <>
                <p>
                  Choose a private password to verify your email and activate
                  your account.
                </p>
                <label htmlFor="activation-password">New password</label>
                <div className="relative">
                  <input
                    id="activation-password"
                    required
                    autoComplete="new-password"
                    type={show ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-describedby="oda-password-policy"
                  />
                  <button
                    type="button"
                    aria-label={show ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-3"
                    onClick={() => setShow(!show)}
                  >
                    {show ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                <small id="oda-password-policy">
                  At least 12 characters. Maximum 72 UTF-8 bytes.
                </small>
                <label htmlFor="activation-repeat">Confirm password</label>
                <input
                  id="activation-repeat"
                  required
                  autoComplete="new-password"
                  type={show ? 'text' : 'password'}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </>
            ) : (
              <p>
                Confirm your email address to finish registration and continue
                to the Academy.
              </p>
            )}
            {error && (
              <p role="alert" className="oda-error">
                {error}
              </p>
            )}
            <button className="oda-btn" type="submit" disabled={busy}>
              {busy
                ? 'Confirming…'
                : step === 'setup'
                  ? 'Set password and activate'
                  : 'Verify email and continue'}
            </button>
          </form>
        )}
        <Link
          className={step === 'done' ? 'oda-btn' : 'oda-text-btn'}
          to={login}
        >
          {step === 'done' ? 'Sign in' : 'Go to login'}
        </Link>
      </main>
    </div>
  );
}
