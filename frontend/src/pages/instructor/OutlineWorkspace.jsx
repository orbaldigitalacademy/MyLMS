import useAutosave from './useAutosave';
import './studioFinish.css';
import PublicationPanel from './PublicationPanel';
import ReviewPanel from './ReviewPanel';
import AssessmentPanel from './AssessmentPanel';
import LessonPanel from './LessonPanel';
import MaterialPanel from './MaterialPanel';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle,
  Clock,
  BookOpen,
  Plus,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { studioAPI, errorText } from '../../services/studioApi';
import { StudioLayout, ErrorNotice } from './InstructorStudio';

const active = (d) => ['queued', 'running'].includes(d?.job?.status);
const emptyLesson = () => ({
  title: '',
  summary: '',
  objectives: [''],
  minutes: 60,
});
const emptyModule = (week) => ({
  title: '',
  description: '',
  start_week: week,
  end_week: week,
  objectives: [''],
  lessons: [emptyLesson()],
});
const changeAt = (arr, i, value) => arr.map((x, n) => (n === i ? value : x));
const move = (arr, i, dir) => {
  const next = [...arr];
  [next[i], next[i + dir]] = [next[i + dir], next[i]];
  return next;
};
const cleanList = (items) => items.map((x) => x.trim()).filter(Boolean);
const trimOutline = (o) => ({
  ...o,
  title: o.title.trim(),
  description: o.description.trim(),
  outcomes: cleanList(o.outcomes),
  prerequisites: cleanList(o.prerequisites),
  assessment_plan: cleanList(o.assessment_plan),
  modules: o.modules.map((m) => ({
    ...m,
    title: m.title.trim(),
    description: m.description.trim(),
    objectives: cleanList(m.objectives),
    lessons: m.lessons.map((l) => ({
      ...l,
      title: l.title.trim(),
      summary: l.summary.trim(),
      objectives: cleanList(l.objectives),
    })),
  })),
});
function ListField({ label, value, onChange }) {
  return (
    <label>
      {label} (one per line)
      <textarea
        rows={3}
        value={value.join('\n')}
        onChange={(e) => onChange(e.target.value.split('\n'))}
      />
    </label>
  );
}
function TextField({ label, value, onChange, area = false, max = 600 }) {
  return (
    <label>
      {label}
      {area ? (
        <textarea
          rows={3}
          maxLength={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          required
          maxLength={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}
function NumField({ label, value, onChange, min, max }) {
  return (
    <label>
      {label}
      <input
        type="number"
        required
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
export default function OutlineWorkspace() {
  const { id } = useParams();
  return <Workspace key={id} id={id} />;
}
function Workspace({ id }) {
  const [step, setStep] = useState(null),
    [editing, setEditing] = useState(false);
  const form = React.useRef(null);
  const [draft, setDraft] = useState(null),
    [outline, setOutline] = useState(null),
    [usage, setUsage] = useState(null),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [busy, setBusy] = useState(false);
  const apply = useCallback((d) => {
    setDraft(d);
    setOutline(d.outline || null);
  }, []);
  const reload = useCallback(async () => {
    try {
      const { data } = await studioAPI.draft(id);
      apply(data);
      const u = await studioAPI.usage();
      setUsage(u.data);
    } catch (e) {
      setError(errorText(e));
    }
  }, [id, apply]);
  useEffect(() => {
    setDraft(null);
    setOutline(null);
    setError('');
    reload();
  }, [reload]);
  const running = active(draft);
  const locked =
    !!draft && !['draft', 'changes_requested'].includes(draft.status);
  useEffect(() => {
    if (!running) return;
    let alive = true,
      timer;
    const poll = async () => {
      try {
        const { data } = await studioAPI.draft(id);
        if (!alive) return;
        apply(data);
        if (active(data)) timer = setTimeout(poll, 3000);
        else {
          const u = await studioAPI.usage();
          if (alive) setUsage(u.data);
        }
      } catch (e) {
        if (alive) {
          setError(errorText(e));
          timer = setTimeout(poll, 6000);
        }
      }
    };
    timer = setTimeout(poll, 3000);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [running, id, apply]);
  const dirty =
    JSON.stringify(outline) !== JSON.stringify(draft?.outline || null);
  const exec = async (action, msg) => {
    if (busy) return false;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { data } = await action();
      apply(data);
      setNotice(msg);
      return true;
    } catch (e) {
      setError(errorText(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const patch = (k, v) => setOutline((o) => ({ ...o, [k]: v }));
  const mod = (i, k, v) =>
    setOutline((o) => ({
      ...o,
      modules: changeAt(o.modules, i, { ...o.modules[i], [k]: v }),
    }));
  const lesson = (i, j, k, v) =>
    setOutline((o) => {
      const m = o.modules[i];
      return {
        ...o,
        modules: changeAt(o.modules, i, {
          ...m,
          lessons: changeAt(m.lessons, j, { ...m.lessons[j], [k]: v }),
        }),
      };
    });
  const moveLesson = (i, j, target) => {
    const modules = outline.modules.map((m) => ({
      ...m,
      lessons: [...m.lessons],
    }));
    const [moved] = modules[i].lessons.splice(j, 1);
    modules[target].lessons.push(moved);
    patch('modules', modules);
  };
  const reorderModules = (i, dir) => {
    let week = 1;
    patch(
      'modules',
      move(outline.modules, i, dir).map((m) => {
        const span = m.end_week - m.start_week + 1;
        const start = week;
        week += span;
        return { ...m, start_week: start, end_week: week - 1 };
      }),
    );
  };
  const generate = () => {
    if (
      !window.confirm(
        (outline
          ? 'Generate a replacement outline? The current saved outline is preserved if generation fails. '
          : 'Generate a curriculum? ') +
          'Your saved topic, syllabus, attached material text and course requirements will be sent to OpenAI. A dispatched attempt uses one allowance and may incur API charges.',
      )
    )
      return;
    exec(
      () => studioAPI.generate(id, draft.revision),
      'Generation queued. You may leave this page and return later.',
    );
  };
  const save = (e) => {
    e.preventDefault();
    exec(
      () => studioAPI.outline(id, draft.revision, trimOutline(outline)),
      'Outline saved for review.',
    );
  };
  const approve = async () => {
    if (
      window.confirm('Approve the saved curriculum for lesson generation?') &&
      (await exec(
        () => studioAPI.approve(id, draft.revision),
        'Curriculum approved.',
      ))
    )
      setStep(1);
  };
  const startManual = () =>
    setOutline({
      title: draft.title,
      description: '',
      outcomes: [''],
      prerequisites: [],
      assessment_plan: [],
      modules: [{ ...emptyModule(1), end_week: draft.duration_weeks }],
    });
  const job = draft?.job;
  useEffect(() => {
    if (!running) return;
    let alive = true;
    studioAPI
      .usage()
      .then((r) => {
        if (alive) setUsage(r.data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [running]);
  const index =
    step ??
    (draft?.status === 'approved'
      ? 4
      : locked
        ? 3
        : draft?.outline_status === 'approved'
          ? 1
          : 0);
  const sections = [
    'Curriculum',
    'Lessons',
    'Assessments',
    'Review',
    'Publish',
  ];
  const linkStep = (n) => {
    setError('');
    setNotice('');
    setStep(n);
    window.scrollTo(0, 0);
  };
  const canWrite = !locked && !running && !busy;
  const autosave = () => {
    if (!form.current?.checkValidity()) return;
    exec(
      () => studioAPI.outline(id, draft.revision, trimOutline(outline)),
      'Outline autosaved. Review the curriculum before approval.',
    );
  };
  useAutosave(canWrite && dirty && !!outline, outline, autosave);
  useEffect(() => {
    if (!editing && !dirty && !busy) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    const click = (e) => {
      if (
        e.target.closest('a') &&
        !window.confirm('Leave this editor? Any unsaved changes will be lost.')
      )
        e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', warn);
      document.removeEventListener('click', click, true);
    };
  }, [dirty, editing, busy]);
  const hasLessons = !!Object.keys(draft?.lesson_content || {}).length;
  const lessons = draft?.outline?.modules.flatMap((m) => m.lessons) || [];
  const done = Object.values(draft?.lesson_content || {}).filter(
    (x) => x.reviewed,
  ).length;
  const genDisabled =
    hasLessons ||
    draft?.assessments?.length > 0 ||
    locked ||
    busy ||
    running ||
    dirty ||
    !usage?.generation_available ||
    !usage?.allowed ||
    usage.remaining <= 0;
  return (
    <StudioLayout>
      <Link to="/instructor/studio" className="os-muted">
        ← Course Studio
      </Link>
      <header className="os-header">
        <div>
          <h1>{draft?.title || 'Curriculum workspace'}</h1>
          <p>
            Revision {draft?.revision} · {draft?.duration_weeks || '—'} weeks
          </p>
        </div>
        <div className="os-actions">
          <button
            disabled={busy || editing}
            onClick={() => {
              if (!dirty || window.confirm('Discard unsaved outline edits?'))
                reload();
            }}
          >
            Refresh
          </button>
          {draft && !running && !locked && !hasLessons && !editing && (
            <Link
              to={'/instructor/studio/' + id}
              onClick={(e) => {
                if (dirty && !window.confirm('Discard unsaved outline edits?'))
                  e.preventDefault();
              }}
            >
              Edit requirements
            </Link>
          )}
        </div>
      </header>
      <ErrorNotice error={error} />
      {notice && (
        <div className="os-info" role="status">
          {notice}
        </div>
      )}
      {draft && (
        <>
          <div className="os-progress">
            <div>
              <strong>
                {done} of {lessons.length} lessons reviewed
              </strong>
              <span>{draft.status.replaceAll('_', ' ')}</span>
            </div>
            <progress
              aria-label="Reviewed lessons"
              value={done}
              max={lessons.length || 1}
            />
            <nav aria-label="Course creation steps">
              {sections.map((name, n) => (
                <button
                  key={name}
                  aria-current={index === n ? 'step' : undefined}
                  disabled={
                    busy ||
                    editing ||
                    dirty ||
                    (n === 4 && draft.status !== 'approved')
                  }
                  onClick={() => linkStep(n)}
                >
                  <span>{n + 1}</span>
                  {name}
                </button>
              ))}
            </nav>
          </div>
          {index === 4 && draft.status === 'approved' && (
            <PublicationPanel draft={draft} />
          )}
          {index === 3 && (
            <ReviewPanel
              draft={draft}
              exec={exec}
              disabled={busy || running || dirty}
            />
          )}
          {index === 2 && (
            <AssessmentPanel
              draft={draft}
              exec={exec}
              onEditing={setEditing}
              disabled={!canWrite}
            />
          )}
          {index === 1 && (
            <LessonPanel
              draft={draft}
              exec={exec}
              onEditing={setEditing}
              disabled={!canWrite}
            />
          )}
          {index === 0 && (
            <>
              <MaterialPanel
                draft={draft}
                disabled={!canWrite || dirty || hasLessons}
                exec={exec}
              />
              <div className="os-card os-outline-status">
                <div>
                  <h2>Outline generation</h2>
                  <p>
                    {usage
                      ? usage.generation_available
                        ? usage.used +
                          ' of ' +
                          usage.limit +
                          ' attempts used · ' +
                          usage.month
                        : 'AI generation is disabled or not configured.'
                      : 'Loading AI allowance…'}
                  </p>
                  <small>
                    Failed dispatched attempts also count. Course requirements
                    are sent to OpenAI; do not include confidential data. No
                    course is published automatically.
                  </small>
                </div>
                <div className="os-actions">
                  <button
                    className="os-primary"
                    disabled={genDisabled}
                    onClick={generate}
                  >
                    <Sparkles size={18} />
                    {draft.outline ? 'Regenerate outline' : 'Generate outline'}
                  </button>
                  {!outline && !running && (
                    <button onClick={startManual}>Build manually</button>
                  )}
                  {job?.status === 'queued' && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        exec(
                          () => studioAPI.cancel(id, draft.revision),
                          'Queued generation cancelled.',
                        )
                      }
                    >
                      Cancel queued job / remaining batch
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
          {job && (
            <div className="os-card" role="status">
              <h2>
                <Clock size={17} /> Latest{' '}
                {job.kind === 'lessons'
                  ? 'lesson batch'
                  : job.kind === 'assessment'
                    ? 'assessment'
                    : 'outline generation'}
                : {job.status}
              </h2>
              <p>
                {job.status === 'queued'
                  ? 'Waiting for the generation worker.'
                  : job.status === 'running'
                    ? 'Generating and validating your curriculum. You can safely leave this page.'
                    : job.status === 'succeeded'
                      ? 'Generated content ready for review.'
                      : job.status === 'cancelled'
                        ? 'Cancelled before dispatch.'
                        : job.error}
              </p>
              {job.usage?.total_tokens != null && (
                <p>
                  Reported tokens: {job.usage.input_tokens ?? '—'} input ·{' '}
                  {job.usage.output_tokens ?? '—'} output ·{' '}
                  {job.usage.total_tokens} total
                </p>
              )}
            </div>
          )}
          {index === 0 && (
            <>
              {draft.outline_stale && (
                <div className="os-info">
                  Course requirements changed. Update and save the outline or
                  regenerate it before approving.
                </div>
              )}
              {outline && (
                <form ref={form} className="os-form" onSubmit={save}>
                  <fieldset disabled={locked || running || busy}>
                    <div className="os-card os-outline-fields">
                      <div className="os-header">
                        <div>
                          <h2>Course outline</h2>
                          <p>
                            {outline.modules.length} modules ·{' '}
                            {outline.modules.reduce(
                              (n, m) => n + m.lessons.length,
                              0,
                            )}{' '}
                            lessons ·{' '}
                            {outline.modules.reduce(
                              (n, m) =>
                                n +
                                m.lessons.reduce((a, l) => a + l.minutes, 0),
                              0,
                            )}{' '}
                            teaching minutes
                          </p>
                        </div>
                        <strong>
                          {draft.outline_status === 'approved' && !dirty
                            ? 'Approved'
                            : dirty
                              ? busy
                                ? 'Saving…'
                                : 'Autosave pending'
                              : 'Review required'}
                        </strong>
                      </div>
                      <TextField
                        label="Course title"
                        value={outline.title}
                        max={200}
                        onChange={(v) => patch('title', v)}
                      />
                      <TextField
                        label="Course description"
                        area
                        max={1800}
                        value={outline.description}
                        onChange={(v) => patch('description', v)}
                      />
                      <ListField
                        label="Learning outcomes"
                        value={outline.outcomes}
                        onChange={(v) => patch('outcomes', v)}
                      />
                      <ListField
                        label="Prerequisites"
                        value={outline.prerequisites}
                        onChange={(v) => patch('prerequisites', v)}
                      />
                      <ListField
                        label="Assessment plan"
                        value={outline.assessment_plan}
                        onChange={(v) => patch('assessment_plan', v)}
                      />
                    </div>
                    {outline.modules.map((m, i) => (
                      <section
                        className="os-card os-outline-fields"
                        key={m.stable_id || i}
                      >
                        <div className="os-header">
                          <h2>
                            <BookOpen size={19} /> Module {i + 1}
                          </h2>
                          <div className="os-actions">
                            <button
                              type="button"
                              aria-label="Move module up"
                              disabled={i === 0}
                              onClick={() => reorderModules(i, -1)}
                            >
                              <ArrowUp size={16} />
                            </button>
                            <button
                              type="button"
                              aria-label="Move module down"
                              disabled={i === outline.modules.length - 1}
                              onClick={() => reorderModules(i, 1)}
                            >
                              <ArrowDown size={16} />
                            </button>
                            <button
                              type="button"
                              disabled={outline.modules.length === 1}
                              onClick={() =>
                                patch(
                                  'modules',
                                  outline.modules.filter((_, n) => n !== i),
                                )
                              }
                            >
                              Remove module
                            </button>
                          </div>
                        </div>
                        <TextField
                          label="Module title"
                          max={200}
                          value={m.title}
                          onChange={(v) => mod(i, 'title', v)}
                        />
                        <TextField
                          label="Description"
                          area
                          value={m.description}
                          onChange={(v) => mod(i, 'description', v)}
                        />
                        <div className="os-fields">
                          <NumField
                            label="Start week"
                            value={m.start_week}
                            min={1}
                            max={draft.duration_weeks}
                            onChange={(v) => mod(i, 'start_week', v)}
                          />
                          <NumField
                            label="End week"
                            value={m.end_week}
                            min={1}
                            max={draft.duration_weeks}
                            onChange={(v) => mod(i, 'end_week', v)}
                          />
                        </div>
                        <ListField
                          label="Module objectives"
                          value={m.objectives}
                          onChange={(v) => mod(i, 'objectives', v)}
                        />
                        {m.lessons.map((l, j) => (
                          <div className="os-lesson" key={l.stable_id || j}>
                            <div className="os-header">
                              <h3>
                                Lesson {i + 1}.{j + 1}
                              </h3>
                              <div className="os-actions">
                                <button
                                  type="button"
                                  aria-label="Move lesson up"
                                  disabled={j === 0}
                                  onClick={() =>
                                    mod(i, 'lessons', move(m.lessons, j, -1))
                                  }
                                >
                                  <ArrowUp size={14} />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Move lesson down"
                                  disabled={j === m.lessons.length - 1}
                                  onClick={() =>
                                    mod(i, 'lessons', move(m.lessons, j, 1))
                                  }
                                >
                                  <ArrowDown size={14} />
                                </button>
                                <button
                                  type="button"
                                  disabled={m.lessons.length === 1}
                                  onClick={() =>
                                    mod(
                                      i,
                                      'lessons',
                                      m.lessons.filter((_, n) => n !== j),
                                    )
                                  }
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                            {outline.modules.length > 1 && (
                              <label>
                                Move lesson to module
                                <select
                                  value={i}
                                  disabled={m.lessons.length === 1}
                                  onChange={(e) =>
                                    moveLesson(i, j, Number(e.target.value))
                                  }
                                >
                                  {outline.modules.map((dest, n) => (
                                    <option
                                      key={n}
                                      value={n}
                                      disabled={
                                        n !== i && dest.lessons.length >= 8
                                      }
                                    >
                                      {n + 1}. {dest.title}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            )}
                            <TextField
                              label="Lesson title"
                              max={200}
                              value={l.title}
                              onChange={(v) => lesson(i, j, 'title', v)}
                            />
                            <TextField
                              label="Lesson summary"
                              area
                              value={l.summary}
                              onChange={(v) => lesson(i, j, 'summary', v)}
                            />
                            <ListField
                              label="Lesson objectives"
                              value={l.objectives}
                              onChange={(v) => lesson(i, j, 'objectives', v)}
                            />
                            <NumField
                              label="Teaching minutes"
                              min={5}
                              max={480}
                              value={l.minutes}
                              onChange={(v) => lesson(i, j, 'minutes', v)}
                            />
                          </div>
                        ))}
                        <button
                          type="button"
                          className="os-secondary"
                          disabled={
                            m.lessons.length >= 8 ||
                            outline.modules.reduce(
                              (n, x) => n + x.lessons.length,
                              0,
                            ) >= 72
                          }
                          onClick={() =>
                            mod(i, 'lessons', [...m.lessons, emptyLesson()])
                          }
                        >
                          <Plus size={16} /> Add lesson
                        </button>
                      </section>
                    ))}
                    <div className="os-actions">
                      <button
                        type="button"
                        disabled={
                          outline.modules.length >=
                            Math.min(24, draft.duration_weeks) ||
                          outline.modules.reduce(
                            (n, m) => n + m.lessons.length,
                            0,
                          ) >= 72
                        }
                        onClick={() =>
                          patch('modules', [
                            ...outline.modules,
                            emptyModule(
                              Math.min(
                                draft.duration_weeks,
                                outline.modules.at(-1).end_week + 1,
                              ),
                            ),
                          ])
                        }
                      >
                        <Plus size={16} /> Add module
                      </button>
                      <button type="submit" className="os-primary">
                        Save outline
                      </button>
                      <button
                        type="button"
                        disabled={
                          !draft.outline ||
                          dirty ||
                          draft.outline_stale ||
                          draft.outline_status === 'approved'
                        }
                        onClick={approve}
                      >
                        <CheckCircle size={18} /> Approve outline
                      </button>
                      {dirty && (
                        <button
                          type="button"
                          onClick={() => setOutline(draft.outline || null)}
                        >
                          Discard changes
                        </button>
                      )}
                    </div>
                    <p>
                      Modules must cover weeks 1–{draft.duration_weeks} in
                      order, without overlaps or gaps. Complete edits autosave
                      after a short pause. Moving lessons keeps their content.
                      Review the new order before approving.
                    </p>
                  </fieldset>
                </form>
              )}
              {draft.job_history?.length > 0 && (
                <details className="os-card">
                  <summary>
                    Previous generation attempts ({draft.job_history.length})
                  </summary>
                  {[...draft.job_history].reverse().map((j) => (
                    <p key={j.id}>
                      {j.queued_at} · {j.status} · {j.model || 'not dispatched'}{' '}
                      · {j.usage?.total_tokens ?? '—'} tokens
                      {j.error ? ' · ' + j.error : ''}
                    </p>
                  ))}
                </details>
              )}
            </>
          )}
          {index < 4 && (
            <div className="os-actions os-next">
              <button
                className="os-primary"
                disabled={
                  busy ||
                  dirty ||
                  editing ||
                  (index === 3 && draft.status !== 'approved')
                }
                onClick={() => linkStep(index + 1)}
              >
                Continue to {sections[index + 1].toLowerCase()} →
              </button>
            </div>
          )}
        </>
      )}
    </StudioLayout>
  );
}
