import React, { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { MailPlus, ShieldCheck } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import api from '../../services/api';
import { AccountRoster } from '../../components/VerificationControls';

const blank = { name: '', email: '', role: 'student' };

function creationProblem(response) {
  if (!response) {
    return 'No confirmation reached this browser. The account may already exist. Check the list below before trying again.';
  }
  const { status, data } = response;
  if (status === 401)
    return 'Your session expired. Sign in again as an administrator.';
  if (status === 403)
    return 'You need an active administrator account to create users.';
  if (status === 422) {
    const detail = data?.detail;
    const message = Array.isArray(detail) ? detail[0]?.msg : detail;
    return typeof message === 'string'
      ? message
      : 'Check the name, email address and role.';
  }
  if (status === 429)
    return 'Too many requests. Wait a moment and check the account list.';
  if (status === 400 && typeof data?.detail === 'string') return data.detail;
  if (status === 409)
    return 'An account detail is already in use. Search for the existing account below.';
  const ref = /^[a-f0-9]{16}$/.test(data?.reference || '')
    ? ' Reference ' + data.reference + '.'
    : '';
  return (
    'Account creation is unconfirmed (HTTP ' +
    status +
    '). Check the list below before trying again.' +
    ref
  );
}

export default function CreateUser() {
  // Older LMS builds also mount this page outside the protected routes.
  const { loading, isAuthenticated, isAdmin } = useAuth();
  if (loading) return <p role="status">Checking your account…</p>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <InviteUser />;
}

function InviteUser() {
  const [data, setData] = useState(blank),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const [revision, setRevision] = useState(0);
  const [checkEmail, setCheckEmail] = useState('');
  const [params] = useSearchParams();
  const field = (key) => ({
    value: data[key],
    onChange: (e) => {
      setData({ ...data, [key]: e.target.value });
      setError('');
      setMessage('');
    },
  });
  async function create(e) {
    e.preventDefault();
    if (busy) return;
    const body = {
      role: data.role,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
    };
    if (body.name.length < 2) {
      setError('Enter a full name.');
      return;
    }
    if (
      body.role === 'admin' &&
      !window.confirm(
        'Give administrator privileges to ' +
          body.email +
          ' after verification?',
      )
    )
      return;
    setError('');
    setMessage('');
    setBusy(true);
    try {
      // Use the existing client and its administrator authentication headers.
      // Never retry this write automatically if the response is missing.
      const result = await api.post('/admin/users', body, { timeout: 45000 });
      if (
        result.status !== 201 ||
        !result.data?.id ||
        String(result.data.email || '').toLowerCase() !== body.email
      ) {
        throw new Error('Unexpected account confirmation');
      }
      setCheckEmail('');
      setMessage(
        'Account created for ' +
          body.email +
          '. Activation email queued. Check the delivery status below.',
      );
      setData(blank);
      setRevision((n) => n + 1);
    } catch (err) {
      setError(creationProblem(err.response));
      const code = err.response?.status;
      if (!code || code >= 500 || [400, 409].includes(code)) {
        // Refresh the most recent records once. Do not put the email in a URL automatically.
        setCheckEmail(body.email);
        setRevision((n) => n + 1);
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="hidden lg:block">
        <AdminSidebar />
      </div>
      <main className="oda-accounts lg:ml-64">
        <Link className="oda-text-btn" to="/admin">
          ← Dashboard
        </Link>
        <h1>User accounts</h1>
        <section className="oda-box">
          <h2>Create user</h2>
          <p className="oda-help">
            <ShieldCheck size={18} /> We’ll email a private activation link so
            the recipient can verify their address and choose a password.
          </p>
          <form onSubmit={create}>
            <fieldset className="oda-new" disabled={busy}>
              <label>
                Full name
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  autoComplete="off"
                  {...field('name')}
                />
              </label>
              <label>
                Email address
                <input
                  required
                  type="email"
                  maxLength={254}
                  autoComplete="off"
                  {...field('email')}
                />
              </label>
              <label>
                Role
                <select {...field('role')}>
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                  <option value="admin">Administrator</option>
                </select>
              </label>
              <button type="submit" className="oda-btn">
                <MailPlus size={17} />
                {busy ? 'Creating…' : 'Create and invite'}
              </button>
            </fieldset>
            {message && (
              <p className="oda-success mt-3" role="status">
                {message}
              </p>
            )}
            {error && (
              <p className="oda-error mt-3" role="alert">
                {error}
              </p>
            )}
          </form>
        </section>
        <AccountRoster
          revision={revision}
          checkEmail={checkEmail}
          initialFilter={params.get('state') === 'pending' ? 'pending' : 'all'}
        />
      </main>
    </div>
  );
}
