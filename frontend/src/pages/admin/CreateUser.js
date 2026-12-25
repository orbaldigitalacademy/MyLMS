import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MailPlus, ShieldCheck } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI } from '../../services/api';
import { AccountRoster } from '../../components/VerificationControls';

const blank = { name: '', email: '', role: 'student' };

export default function CreateUser() {
  const [data, setData] = useState(blank),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const [revision, setRevision] = useState(0);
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
      ...data,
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
      await adminAPI.createUser(body);
      setMessage(
        'Account created for ' +
          body.email +
          '. Activation email queued. Check the delivery status below.',
      );
      setData(blank);
      setRevision((n) => n + 1);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
            ? detail[0]?.msg
            : 'Unable to confirm creation. Check the account list before retrying.',
      );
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
          initialFilter={params.get('state') === 'pending' ? 'pending' : 'all'}
        />
      </main>
    </div>
  );
}
