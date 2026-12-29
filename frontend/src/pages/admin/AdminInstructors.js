import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AdminResend,
  VerificationStatus,
} from '../../components/VerificationControls';
import AdminSidebar from '../../components/AdminSidebar';
import { studioAPI, errorText } from '../../services/studioApi';
import { ErrorNotice } from '../instructor/InstructorStudio';
import '../instructor/studio.css';

const blank = { name: '', email: '' };
export default function AdminInstructors() {
  const [teachers, setTeachers] = useState([]),
    [courses, setCourses] = useState([]),
    [settings, setSettings] = useState(null),
    [form, setForm] = useState(blank),
    [course, setCourse] = useState(''),
    [teacher, setTeacher] = useState(''),
    [policy, setPolicy] = useState({
      generation_allowed: true,
      monthly_generation_limit: 10,
    }),
    [policyId, setPolicyId] = useState(''),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try {
      const [a, b, c] = await Promise.all([
        studioAPI.instructors(),
        studioAPI.courses(),
        studioAPI.settings(),
      ]);
      setTeachers(a.data);
      setCourses(b.data.filter((item) => !item.studio_managed));
      setSettings(c.data);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  const run = async (action, message) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(message);
      await refresh();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const active = teachers.filter((t) => !t.blocked && t.is_verified);
  return (
    <div className="os-admin">
      <AdminSidebar />
      <main className="os-main">
        <header className="os-header">
          <div>
            <h1>Instructor management</h1>
            <p>
              Invite instructors, assign courses and configure AI allowances.
            </p>
          </div>
          <Link className="os-primary" to="/instructor/studio">
            Open AI Course Studio
          </Link>
        </header>
        <ErrorNotice error={error} />
        {notice && (
          <div role="status" className="os-info">
            {notice}
          </div>
        )}
        {loading ? (
          <p>Loading instructor management…</p>
        ) : (
          <>
            <div className="os-card">
              <h2>Invite an instructor</h2>
              <p>
                Instructors receive a private email link to verify their address
                and set their own password.
              </p>
              <form
                className="os-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(async () => {
                    await studioAPI.invite(form);
                    setForm(blank);
                  }, 'Instructor created. Verification email queued.');
                }}
              >
                <fieldset disabled={busy}>
                  <div className="os-fields">
                    {[
                      ['name', 'Full name', 'text'],
                      ['email', 'Email', 'email'],
                    ].map(([k, label, type]) => (
                      <label key={k}>
                        {label}
                        <input
                          required
                          type={type}
                          minLength={k === 'name' ? 2 : undefined}
                          maxLength={k === 'name' ? 120 : 254}
                          value={form[k]}
                          onChange={(e) =>
                            setForm({ ...form, [k]: e.target.value })
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <button className="os-primary">Invite instructor</button>
                </fieldset>
              </form>
            </div>
            <div className="os-card">
              <h2>Instructor accounts</h2>
              <button className="os-primary" onClick={refresh} disabled={busy}>
                Refresh usage
              </button>
              <div className="os-scroll">
                <table className="os-table">
                  <thead>
                    <tr>
                      <th>Name / email</th>
                      <th>Status</th>
                      <th>AI allowance</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teachers.map((t) => (
                      <tr key={t.id}>
                        <td>
                          {t.name}
                          <small>{t.email}</small>
                        </td>
                        <td>
                          <VerificationStatus account={t} />
                          {t.blocked && <small>Blocked</small>}
                          <AdminResend account={t} disabled={busy} />
                        </td>
                        <td>
                          {t.ai_policy.generation_allowed
                            ? (t.usage?.used ?? 0) +
                              ' / ' +
                              t.ai_policy.monthly_generation_limit +
                              ' used'
                            : 'Disabled'}
                        </td>
                        <td>
                          <button
                            disabled={busy}
                            onClick={() =>
                              run(
                                () => studioAPI.block(t.id, !t.blocked),
                                t.blocked
                                  ? 'Instructor unblocked.'
                                  : 'Instructor blocked.',
                              )
                            }
                          >
                            {t.blocked ? 'Unblock' : 'Block'}
                          </button>{' '}
                          <button
                            disabled={busy}
                            onClick={() => {
                              setPolicyId(t.id);
                              setPolicy(t.ai_policy);
                            }}
                          >
                            AI policy
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!teachers.length && <p>No instructor accounts yet.</p>}
            </div>
            {policyId && (
              <div className="os-card">
                <h2>
                  AI policy: {teachers.find((t) => t.id === policyId)?.name}
                </h2>
                <form
                  className="os-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(
                      () => studioAPI.policy(policyId, policy),
                      'AI policy saved.',
                    );
                  }}
                >
                  <fieldset disabled={busy}>
                    <label className="os-inline">
                      <input
                        type="checkbox"
                        checked={policy.generation_allowed}
                        onChange={(e) =>
                          setPolicy({
                            ...policy,
                            generation_allowed: e.target.checked,
                          })
                        }
                      />{' '}
                      Allow AI generation
                    </label>
                    <label>
                      Monthly generation allowance
                      <input
                        type="number"
                        required
                        min={0}
                        max={1000}
                        value={policy.monthly_generation_limit}
                        onChange={(e) =>
                          setPolicy({
                            ...policy,
                            monthly_generation_limit: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <div className="os-actions">
                      <button className="os-primary">Save policy</button>
                      <button type="button" onClick={() => setPolicyId('')}>
                        Close
                      </button>
                    </div>
                  </fieldset>
                </form>
              </div>
            )}
            <div className="os-card">
              <h2>Course assignments</h2>
              <p>
                Courses published by AI Course Studio keep their approved
                instructor.
              </p>
              <form
                className="os-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(
                    () => studioAPI.assign(course, teacher || null),
                    'Course assignment saved.',
                  );
                }}
              >
                <fieldset disabled={busy}>
                  <label>
                    Course
                    <select
                      required
                      value={course}
                      onChange={(e) => {
                        setCourse(e.target.value);
                        setTeacher('');
                      }}
                    >
                      <option value="">Select a course</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title} — {c.instructor_name || 'Unassigned'}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Assign to
                    <select
                      value={teacher}
                      onChange={(e) => setTeacher(e.target.value)}
                    >
                      <option value="">Return to administrator</option>
                      {active.map((t) => (
                        <option value={t.id} key={t.id}>
                          {t.name} ({t.email})
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="os-primary" disabled={!course || busy}>
                    Save assignment
                  </button>
                </fieldset>
              </form>
            </div>
            <div className="os-card">
              <h2>AI configuration</h2>
              <p>
                Generation:{' '}
                {settings?.generation_available
                  ? 'Enabled'
                  : 'Not enabled or configured'}
              </p>
              <p>
                Provider key:{' '}
                {settings?.provider_configured
                  ? 'Configured on backend'
                  : 'Not configured'}
              </p>
              <p>Model: {settings?.model || 'Not configured'}</p>
              <p className="os-muted">
                Each dispatched attempt, successful or not, uses one monthly
                allowance. API usage is billed separately.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
