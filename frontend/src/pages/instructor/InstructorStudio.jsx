import useAutosave from './useAutosave';
import MarkingQueue from './MarkingQueue';
import ReviewQueue from './ReviewQueue';
import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Sparkles,
  Plus,
  FileText,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { studioAPI, errorText } from '../../services/studioApi';
import './studio.css';

export const defaults = {
  title: '',
  source_type: 'topic',
  syllabus: '',
  audience: '',
  level: 'beginner',
  duration_weeks: 12,
  approach: 'theory_practical',
  depth: 'comprehensive',
  outputs: ['lecture_notes', 'worked_examples', 'quizzes'],
};
const outputLabels = {
  lecture_notes: 'Lecture notes',
  worked_examples: 'Worked examples',
  quizzes: 'Quizzes',
  assignments: 'Assignments',
  capstone: 'Capstone project',
  teaching_guide: 'Teaching guide',
  slides: 'Presentation outlines',
  datasets: 'Practice datasets',
};
export function ErrorNotice({ error }) {
  return error ? (
    <div role="alert" className="os-error">
      {error}
    </div>
  ) : null;
}
export function StudioLayout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="os-shell">
      <aside className="os-sidebar">
        <Link to="/instructor" className="os-brand">
          <GraduationCap size={29} />
          <span>
            Orbal Academy<small>Instructor workspace</small>
          </span>
        </Link>
        <nav>
          {[
            ['/instructor', LayoutDashboard, 'Overview'],
            ['/instructor/courses', BookOpen, 'Assigned courses'],
            ['/instructor/studio', Sparkles, 'AI Course Studio'],
          ].map(([to, Icon, label]) => (
            <NavLink end={to === '/instructor'} key={to} to={to}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
          {isAdmin && (
            <Link to="/admin/instructors">Instructor management</Link>
          )}
        </nav>
        <div className="os-account">
          <strong>{user?.name}</strong>
          <small>{user?.email}</small>
          <button
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>
      <main className="os-main">{children}</main>
    </div>
  );
}
export function InstructorDashboard() {
  const [data, setData] = useState(null),
    [error, setError] = useState('');
  useEffect(() => {
    studioAPI
      .dashboard()
      .then((r) => setData(r.data))
      .catch((e) => setError(errorText(e)));
  }, []);
  return (
    <StudioLayout>
      <header className="os-header">
        <div>
          <h1>Instructor overview</h1>
          <p>Plan courses and view your teaching assignments.</p>
        </div>
        <Link className="os-primary" to="/instructor/studio/new">
          <Plus size={18} /> New course draft
        </Link>
      </header>
      <ErrorNotice error={error} />
      {data ? (
        <>
          <div className="os-metrics">
            {[
              ['Assigned courses', data.assigned_courses],
              ['Private drafts', data.drafts],
              ['AI attempts remaining', data.usage?.remaining ?? 0],
            ].map(([label, value]) => (
              <div className="os-card" key={label}>
                <p>{label}</p>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <div className="os-hero">
            <Sparkles size={32} />
            <h2>AI Course Studio</h2>
            <p>
              Start with a topic, syllabus or teaching documents. Generate a
              curriculum, edit the modules and approve the outline.
            </p>
            <Link className="os-light" to="/instructor/studio">
              Open Course Studio <ChevronRight size={18} />
            </Link>
          </div>
          <p className="os-muted">
            {data.generation_available
              ? 'AI generation is configured. Each dispatched attempt counts against your monthly allowance.'
              : 'AI generation is not configured. Contact your administrator.'}
          </p>
        </>
      ) : (
        !error && <p>Loading dashboard…</p>
      )}
    </StudioLayout>
  );
}
export function InstructorCourses() {
  const [data, setData] = useState(null),
    [error, setError] = useState('');
  useEffect(() => {
    studioAPI
      .courses()
      .then((r) => setData(r.data))
      .catch((e) => setError(errorText(e)));
  }, []);
  return (
    <StudioLayout>
      <header className="os-header">
        <div>
          <h1>Assigned courses</h1>
          <p>Existing LMS courses assigned to your account.</p>
        </div>
      </header>
      <ErrorNotice error={error} />
      {data ? (
        <div className="os-list">
          {data.length ? (
            data.map((c) => (
              <article className="os-card os-course" key={c.id}>
                <BookOpen size={22} />
                <div>
                  <h3>{c.title}</h3>
                  <p>
                    {c.duration || 'Duration not set'} ·{' '}
                    {c.is_published ? 'Published' : 'Unpublished'}
                  </p>
                </div>
                {c.is_published && (
                  <Link to={'/courses/' + encodeURIComponent(c.id)}>
                    View course
                  </Link>
                )}
              </article>
            ))
          ) : (
            <p>No courses assigned. Contact your administrator.</p>
          )}
        </div>
      ) : (
        !error && <p>Loading courses…</p>
      )}
    </StudioLayout>
  );
}
export function DraftList() {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [skip, setSkip] = useState(0);
  useEffect(() => {
    let active = true;
    studioAPI
      .drafts(skip)
      .then((r) => {
        if (active) setData(r.data);
      })
      .catch((e) => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, [skip]);
  return (
    <StudioLayout>
      <header className="os-header">
        <div>
          <h1>AI Course Studio</h1>
          <p>Build lessons, review assessments and manage approved releases.</p>
        </div>
        <Link className="os-primary" to="/instructor/studio/new">
          <Plus size={18} /> Create draft
        </Link>
      </header>
      <ErrorNotice error={error} />
      <div className="os-info">
        <Sparkles size={18} /> Generate curricula from topics or pasted
        syllabuses. Attach teaching documents in the curriculum workspace.
      </div>
      <ReviewQueue />
      <MarkingQueue />
      {data ? (
        <>
          <div className="os-list">
            {data.items.length ? (
              data.items.map((d) => (
                <Link
                  className="os-card os-course"
                  key={d.id}
                  to={'/instructor/studio/' + d.id + '/outline'}
                >
                  <FileText size={22} />
                  <div>
                    <h3>{d.title}</h3>
                    <p>
                      {d.duration_weeks} weeks · {d.level} · {d.owner_name}
                    </p>
                  </div>
                  <span>
                    {d.publication
                      ? d.publication.is_published
                        ? 'Published'
                        : 'Withdrawn'
                      : d.status !== 'draft'
                        ? d.status.replaceAll('_', ' ')
                        : d.job?.status === 'queued' ||
                            d.job?.status === 'running'
                          ? d.job.status
                          : d.outline_status === 'approved'
                            ? 'Approved outline'
                            : d.outline_status === 'review'
                              ? 'Review outline'
                              : 'Draft'}{' '}
                    <ChevronRight size={16} />
                  </span>
                </Link>
              ))
            ) : (
              <p>
                No drafts on this page. Create a course draft to get started.
              </p>
            )}
          </div>
          <div className="os-actions">
            <button
              disabled={!skip}
              onClick={() => setSkip(Math.max(0, skip - 50))}
            >
              Previous
            </button>
            <span>{data.total} drafts</span>
            <button
              disabled={skip + 50 >= data.total}
              onClick={() => setSkip(skip + 50)}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        !error && <p>Loading drafts…</p>
      )}
    </StudioLayout>
  );
}
export function DraftEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(defaults),
    [job, setJob] = useState(null),
    [revision, setRevision] = useState(null),
    [ready, setReady] = useState(!id),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const [saved, setSaved] = useState(null),
    [readonly, lock] = useState(false);
  const fromServer = (data) => {
    const value = Object.fromEntries(
      Object.keys(defaults).map((k) => [k, data[k] ?? defaults[k]]),
    );
    setSaved(value);
    setForm(value);
    setRevision(data.revision);
    setJob(data.job);
    lock(
      !['draft', 'changes_requested'].includes(data.status) ||
        Object.keys(data.lesson_content || {}).length > 0,
    );
  };
  useEffect(() => {
    let active = true;
    if (!id) {
      setForm(defaults);
      setSaved(null);
      setJob(null);
      setRevision(null);
      lock(false);
      setReady(true);
    } else {
      setReady(false);
      studioAPI
        .draft(id)
        .then(({ data }) => {
          if (!active) return;
          fromServer(data);
          setReady(true);
        })
        .catch((e) => {
          if (active) setError(errorText(e));
        });
    }
    return () => {
      active = false;
    };
  }, [id]);
  const pending =
    !!id && !!saved && JSON.stringify(form) !== JSON.stringify(saved);
  useAutosave(
    !!(
      pending &&
      !readonly &&
      ready &&
      !busy &&
      !['queued', 'running'].includes(job?.status) &&
      form.title.trim().length >= 2 &&
      (form.source_type === 'topic' || form.syllabus.trim()) &&
      form.duration_weeks >= 1 &&
      form.duration_weeks <= 52
    ),
    form,
    async () => {
      setBusy(true);
      setError('');
      try {
        const { data } = await studioAPI.save(id, { ...form, revision });
        fromServer(data);
      } catch (e) {
        setError(errorText(e));
      } finally {
        setBusy(false);
      }
    },
  );
  const change = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await (id
        ? studioAPI.save(id, { ...form, revision })
        : studioAPI.create(form));
      navigate('/instructor/studio/' + data.id + '/outline');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!window.confirm('Permanently delete this private draft?')) return;
    setBusy(true);
    setError('');
    try {
      await studioAPI.remove(id, revision);
      navigate('/instructor/studio');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <StudioLayout>
      <Link to="/instructor/studio" className="os-muted">
        ← Course Studio
      </Link>
      <header className="os-header">
        <div>
          <h1>{id ? 'Edit course draft' : 'Create course draft'}</h1>
          <p>Nothing is published to the student catalogue.</p>
        </div>
      </header>
      <ErrorNotice error={error} />
      {id && (
        <Link
          className="os-primary"
          to={'/instructor/studio/' + id + '/outline'}
          onClick={(e) => {
            if (busy || (pending && !window.confirm('Discard pending edits?')))
              e.preventDefault();
          }}
        >
          Open curriculum workspace
        </Link>
      )}
      {job && ['queued', 'running'].includes(job.status) && (
        <div className="os-info">
          Generation in progress. Open the curriculum workspace to monitor it.
        </div>
      )}
      {id && ready && (
        <p role="status">
          {readonly
            ? 'Requirements are locked for this draft. Open the curriculum workspace to review the course.'
            : pending
              ? busy
                ? 'Saving…'
                : 'Unsaved changes'
              : 'Requirements saved'}
        </p>
      )}
      {ready ? (
        <form className="os-card os-form" onSubmit={save}>
          <fieldset
            disabled={
              readonly || busy || ['queued', 'running'].includes(job?.status)
            }
          >
            <h2>Source material</h2>
            <div className="os-source">
              {[
                ['topic', 'Topic'],
                ['syllabus', 'Paste syllabus'],
              ].map(([v, t]) => (
                <label key={v}>
                  <input
                    type="radio"
                    checked={form.source_type === v}
                    onChange={() =>
                      setForm((f) => ({
                        ...f,
                        source_type: v,
                        syllabus: v === 'topic' ? '' : f.syllabus,
                      }))
                    }
                  />
                  {t}
                </label>
              ))}
              <span>Upload materials after saving this draft</span>
            </div>
            <label>
              Course title or topic
              <input
                required
                minLength={2}
                maxLength={200}
                value={form.title}
                onChange={(e) => change('title', e.target.value)}
                placeholder="e.g. Data Analytics with Python"
              />
            </label>
            {form.source_type === 'syllabus' && (
              <label>
                Course syllabus
                <textarea
                  required
                  maxLength={50000}
                  rows={8}
                  value={form.syllabus}
                  onChange={(e) => change('syllabus', e.target.value)}
                />
                <small>Do not include confidential or personal data.</small>
              </label>
            )}
            <h2>Course requirements</h2>
            <label>
              Target audience
              <input
                maxLength={500}
                value={form.audience}
                onChange={(e) => change('audience', e.target.value)}
                placeholder="Students and working professionals"
              />
            </label>
            <div className="os-fields">
              <label>
                Level
                <select
                  value={form.level}
                  onChange={(e) => change('level', e.target.value)}
                >
                  {[
                    'beginner',
                    'intermediate',
                    'advanced',
                    'mixed',
                    'postgraduate',
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                Duration (weeks)
                <input
                  type="number"
                  min={1}
                  max={52}
                  required
                  value={form.duration_weeks}
                  onChange={(e) =>
                    change('duration_weeks', Number(e.target.value))
                  }
                />
              </label>
              <label>
                Teaching approach
                <select
                  value={form.approach}
                  onChange={(e) => change('approach', e.target.value)}
                >
                  {[
                    'theory_practical',
                    'project_based',
                    'theory',
                    'practical',
                  ].map((x) => (
                    <option key={x} value={x}>
                      {x.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Content depth
                <select
                  value={form.depth}
                  onChange={(e) => change('depth', e.target.value)}
                >
                  {['concise', 'standard', 'comprehensive', 'academic'].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    ),
                  )}
                </select>
              </label>
            </div>
            <h2>Requested teaching resources</h2>
            <div className="os-checks">
              {Object.entries(outputLabels).map(([k, label]) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={form.outputs.includes(k)}
                    onChange={(e) =>
                      change(
                        'outputs',
                        e.target.checked
                          ? [...form.outputs, k]
                          : form.outputs.filter((x) => x !== k),
                      )
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
            <div className="os-actions">
              <button className="os-primary" type="submit">
                {busy ? 'Saving…' : 'Save and open curriculum'}
              </button>
              {id && (
                <button className="os-danger" type="button" onClick={remove}>
                  Delete draft
                </button>
              )}
              <Link to="/instructor/studio">
                {id ? 'Back to Studio' : 'Cancel'}
              </Link>
            </div>
          </fieldset>
        </form>
      ) : (
        !error && <p>Loading draft…</p>
      )}
    </StudioLayout>
  );
}
