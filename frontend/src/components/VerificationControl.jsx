import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock3, Mail, RefreshCw, Users } from 'lucide-react';
import api from '../services/api';
import './verification.css';

export function safeDestination(value) {
  if (
    typeof value !== 'string' ||
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    /[\\\u0000-\u001f]/.test(value)
  )
    return '/dashboard';
  try {
    const url = new URL(value, window.location.origin);
    if (
      url.origin !== window.location.origin ||
      url.pathname.startsWith('//') ||
      url.pathname === '/verify-email'
    )
      return '/dashboard';
    return url.pathname + url.search + url.hash;
  } catch {
    return '/dashboard';
  }
}

function useCountdown(initial = 0) {
  const [until, setUntil] = useState(() => Date.now() + initial * 1000);
  const [left, setLeft] = useState(initial);
  useEffect(() => {
    function update() {
      setLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    }
    update();
    if (until <= Date.now()) return;
    const timer = setInterval(() => {
      update();
      if (until <= Date.now()) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [until]);
  return [
    left,
    (seconds) => {
      setLeft(seconds);
      setUntil(Date.now() + seconds * 1000);
    },
  ];
}

export function PublicResend({
  email: sharedEmail,
  onEmail,
  next = '/dashboard',
  expanded = false,
}) {
  const [open, setOpen] = useState(expanded),
    [ownEmail, setOwnEmail] = useState('');
  const [busy, setBusy] = useState(false),
    [note, setNote] = useState(''),
    [error, setError] = useState('');
  const [wait, start] = useCountdown();
  const email = sharedEmail ?? ownEmail;
  async function send(e) {
    e.preventDefault();
    if (busy || wait) return;
    setBusy(true);
    setError('');
    setNote('');
    try {
      const { data } = await api.post('/auth/resend-verification', {
        email: email.trim().toLowerCase(),
        next: safeDestination(next),
      });
      setNote(data.message);
      start(60);
    } catch {
      setError(
        'We couldn’t request the email. Check the address and try again in a minute.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="oda-resend">
      {!expanded && (
        <button
          type="button"
          className="oda-text-btn"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <Mail size={16} />
          Resend verification email
        </button>
      )}
      {open && (
        <form className="oda-resend-form" onSubmit={send}>
          <label htmlFor="resend-address">Account email</label>
          <input
            type="email"
            autoComplete="email"
            id="resend-address"
            required
            value={email}
            maxLength={254}
            placeholder="you@example.com"
            onChange={(e) => {
              (onEmail || setOwnEmail)(e.target.value);
              setNote('');
              setError('');
            }}
          />
          <button type="submit" disabled={busy || wait > 0} className="oda-btn">
            {busy
              ? 'Requesting…'
              : wait
                ? 'Try again in ' + wait + 's'
                : 'Send verification link'}
          </button>
          {note && (
            <p className="oda-success" role="status">
              {note}
            </p>
          )}
          {error && (
            <p className="oda-error" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}

export function VerificationStatus({ account }) {
  return account.is_verified ? (
    <span className="oda-pill oda-verified">
      <CheckCircle2 size={14} /> Verified
    </span>
  ) : (
    <span className="oda-pill oda-pending">
      <Clock3 size={14} /> Pending
    </span>
  );
}

export function AdminResend({ account, onSent, disabled = false }) {
  const [wait, start] = useCountdown(account.retry_after || 0);
  const [busy, setBusy] = useState(false),
    [note, setNote] = useState(''),
    [error, setError] = useState('');
  if (account.is_verified || account.blocked || account.is_blocked) return null;
  async function resend() {
    if (
      wait ||
      busy ||
      !window.confirm(
        'Send a new verification email to ' +
          account.email +
          '? The previous link will expire.',
      )
    )
      return;
    setBusy(true);
    setError('');
    setNote('');
    try {
      const { data } = await api.post(
        '/admin/users/' +
          encodeURIComponent(account.id) +
          '/resend-verification',
      );
      setNote('Email queued.');
      start(data.retry_after || 60);
      onSent?.();
    } catch (err) {
      const code = err.response?.status;
      if (code === 429)
        start(Number(err.response.headers['retry-after']) || 60);
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === 'string'
          ? detail
          : 'Unable to request a new email. Refresh and try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="oda-send-action">
      <button
        type="button"
        className="oda-text-btn"
        disabled={disabled || busy || wait > 0}
        onClick={resend}
      >
        <Mail size={15} />
        {busy
          ? 'Requesting…'
          : wait
            ? 'Resend in ' + wait + 's'
            : 'Resend verification'}
      </button>
      {note && (
        <small className="oda-success" role="status">
          {note}
        </small>
      )}
      {error && (
        <small className="oda-error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

function useRoster(state, q, skip, limit) {
  const [result, setResult] = useState(null),
    [error, setError] = useState(false),
    [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setError(false);
    const timeout = setTimeout(
      () => {
        api
          .get('/admin/verification', { params: { state, q, skip, limit } })
          .then(({ data }) => {
            if (active) setResult(data);
          })
          .catch(() => {
            if (active) {
              setResult(null);
              setError(true);
            }
          });
      },
      q ? 250 : 0,
    );
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [state, q, skip, limit, revision]);
  const refresh = useCallback(() => setRevision((x) => x + 1), []);
  return { result, error, refresh };
}

export function VerificationSummary() {
  const { result, error } = useRoster('pending', '', 0, 1);
  return (
    <Link className="oda-summary" to="/admin/create-user?state=pending">
      <Users size={21} />
      <div>
        <strong>Email verification</strong>
        <div>
          {result
            ? result.pending + ' pending · ' + result.verified + ' verified'
            : error
              ? 'Open the account list to check status.'
              : 'Checking accounts…'}
        </div>
      </div>
      <span>Manage accounts →</span>
    </Link>
  );
}

function lastEmail(row) {
  if (row.is_verified)
    return row.verified_at
      ? 'Verified ' + new Date(row.verified_at).toLocaleDateString()
      : 'Verified';
  if (row.expired) return 'Link expired';
  return (
    {
      accepted: 'Accepted by email provider',
      failed: 'Send failed',
      queued: 'Queued',
    }[row.delivery] || 'No delivery record'
  );
}
export function AccountRoster({
  revision,
  initialFilter = 'all',
  checkEmail = '',
}) {
  const [state, setState] = useState(initialFilter),
    [q, setQuery] = useState(''),
    [skip, setSkip] = useState(0);
  const size = 12;
  const { result, error, refresh } = useRoster(state, q.trim(), skip, size);
  // A fresh account should be visible even if the previous filter excluded it.
  const [seen, setSeen] = useState(revision);
  useEffect(() => {
    if (seen === revision) return;
    setSeen(revision);
    setState(checkEmail ? 'all' : 'pending');
    setQuery('');
    setSkip(0);
    refresh();
  }, [revision, seen, refresh, checkEmail]);
  const listed =
    checkEmail &&
    result?.items?.find(
      (row) => String(row.email || '').toLowerCase() === checkEmail,
    );
  return (
    <section className="oda-box oda-roster">
      <div className="oda-heading">
        <div>
          <h2>Email verification</h2>
          {result && (
            <p>
              {result.pending} pending · {result.verified} verified across all
              accounts
            </p>
          )}
        </div>
        <button type="button" className="oda-text-btn" onClick={refresh}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      {listed && (
        <p role="status" className="oda-help">
          An account for {listed.email} already exists.{' '}
          {listed.blocked
            ? 'This account is blocked.'
            : listed.is_verified
              ? 'The email address is verified.'
              : 'Check the email status and resend the invitation if necessary.'}
        </p>
      )}
      <div className="oda-filter">
        <input
          type="search"
          placeholder="Search by name or email"
          aria-label="Search accounts"
          maxLength={120}
          value={q}
          onChange={(e) => {
            setQuery(e.target.value);
            setSkip(0);
          }}
        />
        <select
          aria-label="Verification status"
          value={state}
          onChange={(e) => {
            setState(e.target.value);
            setSkip(0);
          }}
        >
          <option value="all">All accounts</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
        </select>
      </div>
      {error ? (
        <p role="alert" className="oda-error">
          Unable to load accounts. Use Refresh to try again.
        </p>
      ) : !result ? (
        <p>Loading accounts…</p>
      ) : (
        <>
          <div className="oda-records">
            {!result.items.length && <p>No matching accounts on this page.</p>}
            {result.items.map((row) => (
              <article
                className="oda-record"
                data-testid="verification-row"
                key={row.id}
              >
                <div>
                  <strong>{row.name}</strong>
                  <span>{row.email}</span>
                  <small>
                    {row.role}
                    {row.blocked ? ' · Blocked' : ''}
                  </small>
                </div>
                <div>
                  <VerificationStatus account={row} />
                  <small
                    className={row.delivery === 'failed' ? 'oda-error' : ''}
                  >
                    {lastEmail(row)}
                  </small>
                </div>
                <AdminResend
                  key={row.id + row.last_requested_at}
                  account={row}
                  onSent={refresh}
                />
              </article>
            ))}
          </div>
          <div className="oda-heading">
            <span>
              {result.total} matching{' '}
              {result.total === 1 ? 'account' : 'accounts'}
            </span>
            <div className="flex gap-4">
              <button
                className="oda-text-btn"
                disabled={!skip}
                onClick={() => setSkip(Math.max(0, skip - size))}
              >
                Previous
              </button>
              <button
                className="oda-text-btn"
                disabled={skip + size >= result.total}
                onClick={() => setSkip(skip + size)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
