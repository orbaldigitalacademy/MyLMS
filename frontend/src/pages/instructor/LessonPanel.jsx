import useAutosave from './useAutosave';
import { errorText } from '../../services/studioApi';
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import api from '../../services/api';
function Preview({ value }) {
  return (
    <div
      className="os-markdown"
      style={{ overflowWrap: 'anywhere', overflowX: 'auto' }}
    >
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{ img: ({ alt }) => <span>[Image: {alt}]</span> }}
      >
        {value || ''}
      </ReactMarkdown>
    </div>
  );
}
function Editor({ value, onChange }) {
  const ref = React.useRef(null);
  const insert = (a, b = '') => {
    const el = ref.current;
    const start = el.selectionStart,
      end = el.selectionEnd;
    onChange(
      value.slice(0, start) +
        a +
        value.slice(start, end) +
        b +
        value.slice(end),
    );
  };
  return (
    <div>
      <div className="os-actions">
        {[
          ['Bold', '**', '**'],
          ['Italic', '*', '*'],
          ['Heading', '\n## ', '\n'],
          ['List', '\n- ', ''],
          ['Code', '\n```python\n', '\n```\n'],
          ['Equation', '\n$$\n', '\n$$\n'],
          ['Table', '\n| A | B |\n|---|---|\n| 1 | 2 |\n', ''],
        ].map(([name, a, b]) => (
          <button type="button" key={name} onClick={() => insert(a, b)}>
            {name}
          </button>
        ))}
      </div>
      <textarea
        aria-label="Markdown content"
        ref={ref}
        rows={8}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <details>
        <summary>Formatted preview</summary>
        <Preview value={value} />
      </details>
    </div>
  );
}
const fields = ['notes', 'examples', 'exercises', 'summary', 'teaching_guide'];
const empty = Object.fromEntries(fields.map((k) => [k, '']));
const limits = [30000, 12000, 8000, 4000, 6000];
const labels = [
  'Lesson notes',
  'Worked examples',
  'Practice exercises',
  'Summary',
  'Private teaching guide',
];
function Read({ content }) {
  return fields.map((k, i) => (
    <div key={k}>
      <h3>{labels[i]}</h3>
      <Preview value={content[k]} />
    </div>
  ));
}
export default function LessonPanel({ draft, exec, disabled, onEditing }) {
  const [selection, select] = useState(''),
    [edit, setEdit] = useState(null),
    [history, setHistory] = useState(null),
    [problem, setProblem] = useState('');
  const modules = draft.outline?.modules || [];
  const list = modules.flatMap((m, i) =>
    m.lessons.map((l, j) => ({
      ...l,
      i,
      j,
      label: i + 1 + '.' + (j + 1) + ' ' + l.title,
      entry: draft.lesson_content?.['m' + i + '_l' + j],
    })),
  );
  const current = list.find((l) => l.stable_id === selection) || list[0];
  const approved = draft.outline_status === 'approved' && !draft.outline_stale;
  const base = '/ai-courses/drafts/' + encodeURIComponent(draft.id);
  const { stable_id: lid, i, j, entry } = current || {};
  const path = base + '/content/' + lid;
  const editMode = (body) => {
    setEdit(body);
    onEditing(!!body);
    setHistory(null);
    setProblem('');
  };
  const dirty =
    edit && JSON.stringify(edit) !== JSON.stringify(entry?.content || empty);
  const valid =
    edit &&
    edit.notes.length >= 100 &&
    fields.every((k, n) => edit[k].trim() && edit[k].length <= limits[n]);
  const save = async (reviewed) => {
    const ok = await exec(
      () =>
        api.put(
          path,
          { content: edit, revision: draft.revision },
          { params: { reviewed } },
        ),
      reviewed
        ? 'Lesson reviewed.'
        : 'Lesson autosaved. Mark it reviewed when ready.',
    );
    if (ok && reviewed) editMode(null);
  };
  useAutosave(!!(dirty && valid && !disabled && approved), edit, () =>
    save(false),
  );
  const load = async (skip) => {
    setProblem('');
    try {
      const { data } = await api.get(path + '/versions', { params: { skip } });
      setHistory({ ...data, skip, lid });
    } catch (err) {
      setProblem(errorText(err));
    }
  };
  const run = (module, lesson, replace = false) => {
    if (
      window.confirm(
        'Generate lesson content? Each dispatched lesson uses one AI allowance. Existing work is archived on replacement.',
      )
    )
      exec(
        () =>
          api.post(base + '/generate-lessons', {
            revision: draft.revision,
            module,
            lesson,
            replace,
          }),
        'Lesson generation queued.',
      );
  };
  const restore = async (id) => {
    if (
      window.confirm(
        'Restore this version? Review it again before teaching.',
      ) &&
      (await exec(
        () => api.post(path + '/restore/' + id, { revision: draft.revision }),
        'Version restored.',
      ))
    )
      setHistory(null);
  };
  const download = () => {
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            { outline: draft.outline, lesson_content: draft.lesson_content },
            null,
            2,
          ),
        ],
        { type: 'application/json' },
      ),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'private-lessons.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  if (!current)
    return <div className="os-card">Create a curriculum first.</div>;
  const locked = disabled || !approved;
  return (
    <section className="os-card os-outline-fields os-form os-finish">
      <div className="os-header">
        <h2>Teaching content</h2>
        <span className="os-badge">
          {list.filter((l) => l.entry).length} of {list.length} written
        </span>
      </div>
      {!approved && (
        <div className="os-info">
          Approve the current curriculum before editing lessons.
        </div>
      )}
      <label>
        Select lesson
        <select
          value={lid}
          disabled={!!edit}
          onChange={(e) => {
            select(e.target.value);
            setHistory(null);
            setProblem('');
          }}
        >
          {list.map((l) => (
            <option key={l.stable_id} value={l.stable_id}>
              {l.label}
              {l.entry?.reviewed ? ' · Reviewed' : l.entry ? ' · Draft' : ''}
            </option>
          ))}
        </select>
      </label>
      {!edit && (
        <div className="os-actions">
          <button
            className="os-primary"
            disabled={locked}
            onClick={() => run(i, j, !!entry)}
          >
            {entry ? 'Regenerate lesson' : 'Generate lesson'}
          </button>
          <button disabled={locked} onClick={() => run(i, null)}>
            Generate missing module lessons
          </button>
          <button disabled={locked} onClick={() => run(null, null)}>
            Generate all missing lessons
          </button>
          <button
            disabled={locked}
            onClick={() => editMode({ ...(entry?.content || empty) })}
          >
            {entry ? 'Edit and review' : 'Write lesson'}
          </button>
        </div>
      )}
      {!edit && entry && (
        <>
          <p>{entry.reviewed ? 'Reviewed by instructor' : 'Review required'}</p>
          <Read content={entry.content} />
        </>
      )}
      {edit && (
        <fieldset disabled={disabled}>
          <div role="status" className="os-info">
            {!valid
              ? 'Complete every field, including at least 100 characters of notes, to autosave.'
              : dirty
                ? 'Saving changes after you pause…'
                : 'All changes saved'}
          </div>
          {fields.map((k, n) => (
            <div key={k}>
              <h3>{labels[n]}</h3>
              <Editor
                value={edit[k]}
                onChange={(v) => setEdit((prev) => ({ ...prev, [k]: v }))}
              />
              <small>
                {edit[k].length} / {limits[n]}
              </small>
            </div>
          ))}
          <div className="os-actions">
            <button
              disabled={!valid}
              className="os-primary"
              onClick={() => save(true)}
            >
              Save and mark reviewed
            </button>
            <button disabled={!valid || !dirty} onClick={() => save(false)}>
              Save draft now
            </button>
            <button
              onClick={() => {
                if (!dirty || window.confirm('Discard unsaved changes?'))
                  editMode(null);
              }}
            >
              Close editor
            </button>
          </div>
        </fieldset>
      )}
      {!edit && (
        <>
          <div className="os-actions">
            <button onClick={() => load(0)}>Version history</button>
            <button onClick={download}>Export private lessons</button>
            <button
              disabled={
                disabled ||
                !!draft.assessments?.length ||
                !list.some((l) => l.entry)
              }
              onClick={() => {
                if (
                  window.confirm(
                    'Clear ALL saved lessons in this course? Export a copy first.',
                  )
                )
                  exec(
                    () =>
                      api.delete(base + '/lesson-content', {
                        params: { revision: draft.revision },
                      }),
                    'Lesson content cleared.',
                  );
              }}
            >
              Clear all lessons
            </button>
          </div>
          {problem && <p role="alert">{problem}</p>}
          {history?.lid === lid && (
            <div>
              <h3>Saved versions · {history.total}</h3>
              {history.items.map((v) => (
                <details key={v.id}>
                  <summary>{new Date(v.saved_at).toLocaleString()}</summary>
                  <Read content={v.content} />
                  <button
                    disabled={locked}
                    className="os-primary"
                    onClick={() => restore(v.id)}
                  >
                    Restore this version
                  </button>
                </details>
              ))}
              <div className="os-actions">
                {history.skip > 0 && (
                  <button onClick={() => load(history.skip - 10)}>Newer</button>
                )}
                {history.skip + 10 < history.total && (
                  <button onClick={() => load(history.skip + 10)}>Older</button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
