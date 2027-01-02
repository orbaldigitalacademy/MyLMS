import { MathText } from '../../components/AssessmentMath';
import { ExplanationSettings } from '../../components/WorkedExplanations';
import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, ListChecks } from 'lucide-react';
import api from '../../services/api';
import { errorText } from '../../services/studioApi';

function Published({ record, base, enabled, run, busy }) {
  const [reason, setReason] = useState('');
  const path = base + '/' + record.quiz_id;
  const paused = record.paused;
  const toggle = () =>
    run(async () => {
      await api.post(path + '/availability', {
        version: record.version,
        paused: !paused,
        reason: reason.trim(),
      });
      setReason('');
      return paused
        ? 'New attempts reopened.'
        : 'New attempts paused. Active sessions can finish.';
    });
  return (
    <article className="os-prompt">
      <div className="os-header">
        <h3>
          <MathText value={record.title} />
        </h3>
        <span className="os-badge">{paused ? 'Paused' : 'Released'}</span>
      </div>
      <p>
        {record.kind} · Pass at {record.plan.passing_score}% ·{' '}
        {record.plan.duration_minutes} minutes · {record.plan.max_attempts}{' '}
        {record.plan.max_attempts === 1 ? 'attempt' : 'attempts'}
      </p>
      <div className="os-actions">
        <button
          disabled={busy}
          onClick={() =>
            run(async () => {
              await api.post(path + '/verify');
              return 'Verified the approved assessment, settings and course.';
            })
          }
        >
          <ShieldCheck size={17} /> Verify assessment
        </button>
      </div>
      <details>
        <summary>Availability and audit history</summary>
        <p>
          Pausing prevents new attempts. Existing attempts and results are
          preserved.
        </p>
        <label>
          Reason
          <input
            disabled={busy}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        <div className="os-actions">
          <button
            disabled={busy || reason.trim().length < 3 || (paused && !enabled)}
            onClick={toggle}
          >
            {paused ? 'Resume attempts' : 'Pause new attempts'}
          </button>
        </div>
        {record.events.map((e) => (
          <p key={e.version}>
            {new Date(e.at).toLocaleString()} · {e.action} · {e.actor_id}{' '}
            {e.reason && ' · ' + e.reason}
          </p>
        ))}
      </details>
      <ExplanationSettings quizId={record.quiz_id} />
    </article>
  );
}

export default function ExamRelease({ draft, course, independent }) {
  const base = '/admin/ai-studio/exams/' + encodeURIComponent(draft.id);
  const [status, setStatus] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');
  const [preview, show] = useState(null),
    [confirmed, confirm] = useState(false);
  const [fields, setFields] = useState({
    assessment_id: '',
    passing_score: 70,
    max_attempts: 3,
    duration_minutes: 60,
    randomize_questions: true,
    shuffle_options: true,
  });
  const load = useCallback(async () => {
    const { data } = await api.get(base);
    setStatus(data);
  }, [base]);
  useEffect(() => {
    load().catch((e) => setError(errorText(e)));
  }, [load]);
  const run = async (action) => {
    if (busy) return;
    setError('');
    setNotice('');
    setBusy(true);
    try {
      setNotice(await action());
      await load();
    } catch (e) {
      setError(errorText(e));
      show(null);
      confirm(false);
    } finally {
      setBusy(false);
    }
  };
  const update = (k, v) => {
    show(null);
    confirm(false);
    setFields({ ...fields, [k]: v });
  };
  const existing = status?.items || [];
  const hasFinal = existing.some((e) => e.kind === 'final');
  const options = (draft.assessments || []).filter(
    (a) => !existing.some((r) => r.assessment_id === a.id),
  );
  const plan = { ...fields, version: course.version, revision: draft.revision };
  const allow = independent && course.is_published && status?.enabled;
  const publish = () =>
    run(async () => {
      await api.post(base + '/publish', {
        confirmed,
        plan,
        preview_hash: preview.preview_hash,
      });
      update('assessment_id', '');
      return 'Assessment released to eligible students.';
    });
  return (
    <section className="os-card os-form os-finish" data-testid="exam-release">
      <div className="os-header">
        <h2>
          <ListChecks size={21} /> Assessment publishing
        </h2>
        <span className="os-badge">{existing.length} released</span>
      </div>
      <p>
        Choose a reviewed assessment. The timer starts when a student opens it.
        Only a passed whole-course final counts toward the course certificate.
      </p>
      {status && !status.enabled && (
        <div className="os-info">
          Assessment publication is disabled. Administrators can still check the
          preview.
        </div>
      )}
      {!course.is_published && (
        <p>Relist this course before releasing another assessment.</p>
      )}
      {error && (
        <div role="alert" className="os-error">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="os-info">
          {notice}
        </div>
      )}
      {status && options.length > 0 && independent && course.is_published && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              const { data } = await api.post(base + '/preview', plan);
              show(data);
              confirm(false);
              return '';
            });
          }}
        >
          <fieldset disabled={busy}>
            <label>
              Reviewed assessment
              <select
                required
                value={fields.assessment_id}
                onChange={(e) => update('assessment_id', e.target.value)}
              >
                <option value="">Choose an assessment</option>
                {options.map((a) => (
                  <option
                    key={a.id}
                    disabled={
                      a.request.kind === 'final' &&
                      (hasFinal || a.request.module != null)
                    }
                    value={a.id}
                  >
                    {a.assessment.title} · {a.request.kind}
                    {a.request.kind === 'final' && hasFinal
                      ? ' (final already released)'
                      : ''}
                    {a.request.kind === 'final' && a.request.module != null
                      ? ' (whole course required)'
                      : ''}
                  </option>
                ))}
              </select>
            </label>
            <div className="os-columns">
              {[
                ['passing_score', 'Pass mark (%)', 100],
                ['duration_minutes', 'Minutes per attempt', 480],
                ['max_attempts', 'Maximum attempts', 10],
              ].map(([k, label, max]) => (
                <label key={k}>
                  {label}
                  <input
                    required
                    type="number"
                    value={fields[k] || ''}
                    min={1}
                    max={max}
                    onChange={(e) => update(k, Number(e.target.value))}
                  />
                </label>
              ))}
            </div>
            <div className="os-types">
              {[
                ['randomize_questions', 'Shuffle questions'],
                ['shuffle_options', 'Shuffle options'],
              ].map(([k, v]) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={fields[k]}
                    onChange={(e) => update(k, e.target.checked)}
                  />
                  {v}
                </label>
              ))}
            </div>
            <div className="os-actions">
              <button type="submit" disabled={!fields.assessment_id}>
                Preview assessment
              </button>
            </div>
            {preview && (
              <div className="os-prompt">
                <h3>
                  <MathText value={preview.title} />
                </h3>
                <p>
                  <MathText value={preview.instructions} />
                </p>
                <p>
                  {preview.questions.length}{' '}
                  {preview.questions.length === 1 ? 'question' : 'questions'} ·{' '}
                  {preview.points} {preview.points === 1 ? 'point' : 'points'} ·{' '}
                  {preview.required_lessons} required{' '}
                  {preview.required_lessons === 1 ? 'lesson' : 'lessons'} ·{' '}
                  {preview.manual} manually marked
                </p>
                {preview.questions.map((q, i) => (
                  <article key={i}>
                    <strong>
                      {i + 1}. <MathText value={q.question} /> ({q.points}{' '}
                      {q.points === 1 ? 'point' : 'points'})
                    </strong>
                    {q.options.map((o, j) => (
                      <p key={j}>
                        {j + 1}. <MathText value={o} />
                      </p>
                    ))}
                  </article>
                ))}
                <div className="os-types">
                  <label>
                    <input
                      type="checkbox"
                      checked={confirmed}
                      disabled={!allow}
                      onChange={(e) => confirm(e.target.checked)}
                    />
                    I checked these questions and settings. Release this
                    assessment to eligible students.
                  </label>
                </div>
                <button
                  type="button"
                  className="os-primary"
                  onClick={publish}
                  disabled={!allow || !confirmed}
                >
                  Publish assessment
                </button>
              </div>
            )}
          </fieldset>
        </form>
      )}
      {existing.map((rec) => (
        <Published
          key={rec.quiz_id}
          record={rec}
          base={base}
          enabled={allow}
          busy={busy || !independent}
          run={run}
        />
      ))}
      {status && !hasFinal && (
        <p>Certificates are locked until a final is published and passed.</p>
      )}
    </section>
  );
}
