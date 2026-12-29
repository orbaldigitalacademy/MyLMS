import ExamRelease from './ExamRelease';
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle, Eye, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { errorText } from '../../services/studioApi';
import {
  fee,
  LessonReading,
  StudentListing,
} from '../../components/StudioLearning';
import './publication.css';

const levels = ['beginner', 'intermediate', 'advanced'];
const courseLink = (pub) =>
  pub?.is_published && (
    <Link className="os-primary" to={'/courses/' + pub.course_id}>
      <BookOpen size={17} />
      View course
    </Link>
  );

export default function PublicationPanel({ draft }) {
  const { user } = useAuth();
  if (user?.role === 'admin') return <AdminPublication draft={draft} />;
  return (
    <section className="os-card">
      <h2>Course publication</h2>
      <p>
        {!draft.publication
          ? 'Approved and awaiting administrator publication.'
          : draft.publication.is_published
            ? 'Published in the course catalogue.'
            : 'Withdrawn from the catalogue. Existing students retain access.'}
      </p>
      {courseLink(draft.publication)}
    </section>
  );
}

function AdminPublication({ draft }) {
  const base = '/admin/ai-studio/publications/' + encodeURIComponent(draft.id);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(true),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');
  const [preview, setPreview] = useState(null),
    [lessonIndex, setLessonIndex] = useState(0);
  const [confirmed, setConfirmed] = useState(false),
    [reason, setReason] = useState(''),
    [offset, setOffset] = useState(0);
  const [form, setForm] = useState(() => ({
    category: '',
    level: levels.includes(draft.level) ? draft.level : '',
    access: '',
    price_naira: '',
    image_url: '',
    short_description: (draft.outline?.description || '').slice(0, 320),
  }));
  const current = status?.publication;
  const published = current?.is_published;
  const reset = () => {
    setConfirmed(false);
    setPreview(null);
    setLessonIndex(0);
    setReason('');
  };
  const load = useCallback(
    async (skip = 0) => {
      const { data } = await api.get(base, { params: { skip } });
      setStatus(data);
      setOffset(skip);
    },
    [base],
  );
  useEffect(() => {
    let live = true;
    api
      .get(base)
      .then(({ data }) => {
        if (live) setStatus(data);
      })
      .catch((e) => {
        if (live) setError(errorText(e));
      })
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => {
      live = false;
    };
  }, [base]);
  async function run(work) {
    if (busy) return;
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await work();
    } catch (e) {
      setConfirmed(false);
      setError(
        e.response
          ? errorText(e)
          : 'Could not confirm the result. Refresh publication status before retrying.',
      );
    } finally {
      setBusy(false);
    }
  }
  function field(key) {
    return {
      value: form[key],
      onChange: (e) => {
        const value = e.target.value;
        setForm((old) => ({
          ...old,
          [key]: value,
          ...(key === 'access' ? { price_naira: '' } : {}),
        }));
        reset();
        setError('');
        setNotice('');
      },
    };
  }
  function prepare(e) {
    e.preventDefault();
    run(async () => {
      reset();
      const listing = {
        ...form,
        revision: draft.revision,
        price_naira: form.access === 'free' ? 0 : Number(form.price_naira),
      };
      const { data } = await api.post(base + '/preview', listing);
      setPreview({ ...data, listing });
    });
  }
  function commit() {
    run(async () => {
      const { data } = await api.post(
        base + (current ? '/visibility' : '/publish'),
        current
          ? {
              action: published ? 'withdraw' : 'relist',
              version: current.version,
              reason,
              confirmed,
            }
          : {
              listing: preview.listing,
              preview_hash: preview.preview_hash,
              legacy_rechecked: preview.legacy_approval && confirmed,
              confirmed,
            },
      );
      reset();
      setStatus((old) => ({ ...old, publication: data, events: [] }));
      setOffset(0);
      setNotice(
        data.is_published
          ? 'The course is now in the student catalogue.'
          : 'Course withdrawn. Existing students retain access.',
      );
      await load();
    });
  }
  function verify() {
    run(async () => {
      const { data } = await api.post(base + '/verify');
      if (data.version !== current.version) {
        reset();
        await load();
        setNotice('Visibility changed. Review the refreshed status.');
        return;
      }
      setNotice(
        'Verified the approved course and all ' +
          data.lesson_count +
          ' lessons.',
      );
    });
  }
  const allowed = status?.publishing_enabled && status?.independent_admin;
  const confirmation = (label) => (
    <label className="oda-pub-check">
      <input
        type="checkbox"
        checked={confirmed}
        disabled={busy}
        onChange={(e) => setConfirmed(e.target.checked)}
      />
      {label}
    </label>
  );
  return (
    <>
      <section className="os-card oda-pub" aria-busy={busy}>
        <div className="os-header">
          <div>
            <div className="oda-kicker">
              Academic approval · Revision {draft.revision}
            </div>
            <h2>
              {current
                ? published
                  ? 'Published'
                  : 'Withdrawn'
                : 'Course and lesson publishing'}
            </h2>
          </div>
          <button
            className="oda-refresh"
            disabled={busy}
            onClick={() =>
              run(async () => {
                reset();
                await load();
              })
            }
          >
            Refresh status
          </button>
        </div>
        {busy && <p role="status">Checking publication…</p>}
        {status && !status.publishing_enabled && (
          <div className="os-info">
            Publishing and relisting are disabled on this server. Preview,
            verification and withdrawal remain available.
          </div>
        )}
        {status && !status.independent_admin && (
          <p>
            A different administrator must preview, publish or relist a course
            you authored.
          </p>
        )}
        {status && !current && status.independent_admin && (
          <>
            <p>
              Set the catalogue details. Each reviewed lesson will be available
              to enrolled students. Teaching guides, uploads and comments stay
              private. Release assessments separately after publishing the
              course.
            </p>
            {status.legacy_approval && (
              <p className="oda-warning">
                This approval predates content checksums. Compare the full
                preview with the academic review before publishing.
              </p>
            )}
            {!preview ? (
              <form className="os-form" onSubmit={prepare}>
                <fieldset disabled={busy}>
                  <div className="oda-pub-grid">
                    <label>
                      Category
                      <input
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder="Data Analytics"
                        {...field('category')}
                      />
                    </label>
                    <label>
                      Catalogue level
                      <select required {...field('level')}>
                        <option value="">Choose level</option>
                        {levels.map((l) => (
                          <option key={l} value={l}>
                            {l[0].toUpperCase() + l.slice(1)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Enrolment
                      <select required {...field('access')}>
                        <option value="">Choose free or paid</option>
                        <option value="free">Free</option>
                        <option value="paid">Paid</option>
                      </select>
                    </label>
                    {form.access === 'paid' && (
                      <label>
                        Fee in naira
                        <input
                          required
                          type="number"
                          step="1"
                          min="1"
                          max="999999999"
                          {...field('price_naira')}
                        />
                      </label>
                    )}
                    <label>
                      Cover URL (optional)
                      <input
                        type="url"
                        placeholder="https://"
                        maxLength={1000}
                        {...field('image_url')}
                      />
                    </label>
                  </div>
                  <label>
                    Catalogue description
                    <textarea
                      required
                      minLength={10}
                      maxLength={320}
                      rows={3}
                      {...field('short_description')}
                    />
                  </label>
                  <div>
                    <button className="os-primary" type="submit">
                      <Eye size={17} />
                      Preview course and lessons
                    </button>
                  </div>
                </fieldset>
              </form>
            ) : (
              <>
                <div className="os-header">
                  <h3>Student preview</h3>
                  <button
                    className="oda-refresh"
                    disabled={busy}
                    onClick={reset}
                  >
                    Edit listing
                  </button>
                </div>
                <StudentListing
                  course={preview.course}
                  lessons={preview.lessons}
                />
                <label>
                  Enrolled student view
                  <select
                    value={lessonIndex}
                    onChange={(e) => setLessonIndex(Number(e.target.value))}
                  >
                    {preview.lessons.map((l, i) => (
                      <option key={l.id} value={i}>
                        {l.module_number}.{l.lesson_number} · {l.title}
                      </option>
                    ))}
                  </select>
                </label>
                <div
                  className="oda-sample"
                  key={lessonIndex}
                  tabIndex={0}
                  role="region"
                  aria-label="Lesson preview"
                >
                  <LessonReading lesson={preview.lessons[lessonIndex]} />
                </div>
                {allowed && preview.publishing_enabled && (
                  <>
                    {confirmation(
                      preview.legacy_approval
                        ? 'I rechecked this earlier approval against all student content, the listing and the fee. Publish and open enrolment.'
                        : 'I have checked the listing, fee and lesson content. Make this course public and open enrolment.',
                    )}
                    <div>
                      <button
                        className="os-primary"
                        disabled={!confirmed || busy}
                        onClick={commit}
                      >
                        <CheckCircle size={17} />
                        Publish course and lessons · {fee(preview.course.price)}
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}
        {current && (
          <>
            <div>
              <h3>{current.title}</h3>
              <p>
                {current.module_count} modules · {current.lesson_count} lessons
                · {fee(current.price_naira)} · Release version {current.version}
              </p>
            </div>
            <div className="os-actions">
              {courseLink(current)}
              <button disabled={busy} onClick={verify}>
                <ShieldCheck size={18} />
                Verify publication
              </button>
            </div>
            <details className="oda-audit" open>
              <summary>Publication history</summary>
              {status.events.map((event) => (
                <div key={event.version}>
                  <strong>
                    {
                      {
                        publish: 'Published',
                        withdraw: 'Withdrawn',
                        relist: 'Relisted',
                      }[event.action]
                    }
                  </strong>{' '}
                  · {event.actor_name} · {new Date(event.at).toLocaleString()}
                  {event.reason && <p>{event.reason}</p>}
                </div>
              ))}
              {current.version > 20 && (
                <div className="os-actions">
                  <button
                    disabled={busy || !offset}
                    onClick={() => run(() => load(offset - 20))}
                  >
                    Newer
                  </button>
                  <button
                    disabled={busy || offset + 20 >= current.version}
                    onClick={() => run(() => load(offset + 20))}
                  >
                    Older
                  </button>
                </div>
              )}
            </details>
            {(published || allowed) && (
              <details className="oda-audit" key={current.version}>
                <summary>
                  {published ? 'Withdraw from catalogue' : 'Relist this course'}
                </summary>
                <p>
                  {published
                    ? 'Close new enrolments and remove the public listing. Students who already have access can keep learning.'
                    : 'Recheck the original content, reopen enrolment and restore the same course link and fee.'}
                </p>
                <label>
                  Reason for this change
                  <textarea
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      setConfirmed(false);
                    }}
                    maxLength={500}
                    rows={2}
                  />
                </label>
                {confirmation(
                  published ? 'I confirm withdrawal.' : 'I confirm relisting.',
                )}
                <button
                  className="os-primary"
                  onClick={commit}
                  disabled={busy || !confirmed || reason.trim().length < 3}
                >
                  {published ? 'Withdraw course' : 'Relist course'}
                </button>
              </details>
            )}
          </>
        )}
        {error && (
          <div className="os-error" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="os-info" role="status">
            {notice}
          </div>
        )}
      </section>
      {current && (
        <ExamRelease
          key={current.version}
          draft={draft}
          course={current}
          independent={status.independent_admin}
        />
      )}
    </>
  );
}
