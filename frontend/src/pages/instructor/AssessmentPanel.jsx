import {
  MathField,
  MathText,
  MathPreview,
} from '../../components/AssessmentMath';
import { containsMath } from '../../components/assessmentMathTokens';
import React, { useState } from 'react';
import api from '../../services/api';
import useAutosave from './useAutosave';

const labels = {
  mcq: 'Multiple choice',
  truefalse: 'True or false',
  short: 'Short answer',
  essay: 'Essay',
  practical: 'Practical',
};
const kinds = {
  quiz: 'Quiz',
  final: 'Final examination',
  assignment: 'Assignment',
  capstone: 'Capstone project',
};
const question = (type) => ({
  question_type: type,
  question: '',
  options:
    type === 'mcq' ? ['', ''] : type === 'truefalse' ? ['True', 'False'] : [],
  correct_answer: '',
  explanation: '',
  rubric: '',
  points: 1,
});
function download(a) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(a.assessment, null, 2)], {
      type: 'application/json',
    }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'private-assessment-' + a.id + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function valid(a) {
  return (
    a.title.trim().length >= 3 &&
    a.instructions.trim() &&
    a.questions.every(
      (q) =>
        q.question.trim().length >= 5 &&
        q.explanation.trim() &&
        q.correct_answer.trim() &&
        Number.isInteger(q.points) &&
        q.points >= 1 &&
        q.points <= 100 &&
        (!q.options.length ||
          (new Set(q.options).size === q.options.length &&
            q.options.every((o) => o.trim()) &&
            q.options.includes(q.correct_answer))) &&
        (!['practical', 'essay'].includes(q.question_type) || q.rubric.trim()),
    )
  );
}
export default function AssessmentPanel({ draft, exec, disabled, onEditing }) {
  const [kind, setKind] = useState('quiz'),
    [scope, setScope] = useState(''),
    [count, setCount] = useState(5),
    [difficulty, setDifficulty] = useState('mixed'),
    [types, setTypes] = useState(['mcq']);
  const [editing, select] = useState(''),
    [content, set] = useState(null);
  const base = '/ai-courses/drafts/' + encodeURIComponent(draft.id);
  const entries = draft.assessments || [],
    item = entries.find((x) => x.id === editing);
  const locked =
    disabled || draft.outline_status !== 'approved' || draft.outline_stale;
  const spec = { kind, module: scope === '' ? null : Number(scope) };
  const dirty =
    content && JSON.stringify(item?.assessment) !== JSON.stringify(content);
  const editor = (id, form) => {
    set(form);
    select(id);
    onEditing(!!id);
  };
  const patch = (i, change) =>
    set({
      ...content,
      questions: content.questions.map((q, j) =>
        i === j ? { ...q, ...change } : q,
      ),
    });
  const save = async (reviewed) => {
    const ok = await exec(
      () =>
        item
          ? api.put(base + '/assessments/' + item.id, {
              revision: draft.revision,
              assessment: content,
              reviewed,
            })
          : api.post(base + '/assessments', {
              ...spec,
              revision: draft.revision,
              assessment: content,
            }),
      reviewed
        ? 'Assessment reviewed.'
        : item
          ? 'Assessment autosaved.'
          : 'Draft created. Check the questions and mark them reviewed.',
    );
    if (ok && (reviewed || !item)) editor('', null);
  };
  useAutosave(!!(item && !locked && dirty && valid(content)), content, () =>
    save(false),
  );
  if (content)
    return (
      <section className="os-card os-form os-finish">
        <h2>
          {item ? 'Edit assessment' : 'Write ' + kinds[kind].toLowerCase()}
        </h2>
        <fieldset disabled={locked}>
          <MathField
            label="Assessment title"
            value={content.title}
            single
            maxLength={200}
            onChange={(title) => set({ ...content, title })}
          />
          <MathField
            label="Student instructions"
            value={content.instructions}
            maxLength={3000}
            onChange={(instructions) => set({ ...content, instructions })}
          />
          <p className="text-sm">
            Use Equation to insert a formula. Short answers use text matching.
            Choose Essay for solutions that need mathematical judgement.
          </p>
          {content.questions.map((q, i) => (
            <fieldset className="os-prompt" key={i}>
              <div className="os-header">
                <h3>Question {i + 1}</h3>
                <button
                  type="button"
                  disabled={content.questions.length === 1}
                  onClick={() =>
                    set({
                      ...content,
                      questions: content.questions.filter((x, k) => i !== k),
                    })
                  }
                >
                  Remove question
                </button>
              </div>
              <div className="os-columns">
                <label>
                  Format
                  <select
                    value={q.question_type}
                    onChange={(e) =>
                      patch(i, {
                        ...question(e.target.value),
                        question: q.question,
                        points: q.points,
                      })
                    }
                  >
                    {Object.entries(labels).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Points
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={q.points || ''}
                    onChange={(e) =>
                      patch(i, { points: Number(e.target.value) })
                    }
                  />
                </label>
              </div>
              <MathField
                label="Question text"
                value={q.question}
                rows={3}
                maxLength={3000}
                onChange={(question) => patch(i, { question })}
              />
              {q.question_type === 'mcq' && (
                <>
                  <div className="os-columns">
                    {q.options.map((o, j) => (
                      <MathField
                        key={j}
                        label={'Option ' + (j + 1)}
                        value={o}
                        rows={2}
                        maxLength={1000}
                        onChange={(value) =>
                          patch(i, {
                            options: q.options.map((a, b) =>
                              j === b ? value : a,
                            ),
                            correct_answer:
                              o && q.correct_answer === o
                                ? value
                                : q.correct_answer,
                          })
                        }
                      />
                    ))}
                  </div>
                  <div className="os-actions">
                    <button
                      disabled={q.options.length >= 6}
                      onClick={() => patch(i, { options: [...q.options, ''] })}
                    >
                      Add option
                    </button>
                    <button
                      disabled={q.options.length <= 2}
                      onClick={() =>
                        patch(i, {
                          options: q.options.slice(0, -1),
                          correct_answer: '',
                        })
                      }
                    >
                      Remove last option
                    </button>
                  </div>
                </>
              )}
              {q.options.length ? (
                <div className="oda-bank-grid">
                  <label>
                    Correct answer
                    <select
                      value={q.correct_answer}
                      onChange={(e) =>
                        patch(i, { correct_answer: e.target.value })
                      }
                    >
                      <option value="">Choose an answer</option>
                      {q.options.map(
                        (o, j) =>
                          o && (
                            <option key={j} value={o}>
                              {containsMath(o) ? 'Option ' + (j + 1) : o}
                            </option>
                          ),
                      )}
                    </select>
                  </label>
                  <MathPreview
                    value={q.correct_answer}
                    label="Selected answer"
                  />
                </div>
              ) : (
                <MathField
                  label={
                    q.question_type === 'short'
                      ? 'Exact answer (case insensitive)'
                      : 'Sample answer for the marker'
                  }
                  value={q.correct_answer}
                  maxLength={4000}
                  onChange={(correct_answer) => patch(i, { correct_answer })}
                />
              )}
              <MathField
                label="Explanation"
                value={q.explanation}
                rows={3}
                maxLength={4000}
                onChange={(explanation) => patch(i, { explanation })}
              />
              {(['practical', 'essay'].includes(q.question_type) ||
                q.rubric) && (
                <MathField
                  label="Marking rubric"
                  value={q.rubric}
                  maxLength={4000}
                  onChange={(rubric) => patch(i, { rubric })}
                />
              )}
            </fieldset>
          ))}
          <p role="status">
            {!valid(content)
              ? 'Complete the questions, answers, points, explanations and any required rubrics.'
              : item
                ? dirty
                  ? 'Autosave pending'
                  : 'All changes saved'
                : 'Ready to save as a draft.'}
          </p>
          <div className="os-actions">
            <button
              disabled={content.questions.length >= 20}
              onClick={() =>
                set({
                  ...content,
                  questions: [...content.questions, question('mcq')],
                })
              }
            >
              Add question
            </button>
            <button
              disabled={!valid(content) || (!dirty && !!item)}
              onClick={() => save(false)}
            >
              Save draft
            </button>
            {item && (
              <button
                className="os-primary"
                disabled={!valid(content) || item.stale}
                onClick={() => save(true)}
              >
                Save and mark reviewed
              </button>
            )}
            <button
              onClick={() => {
                if (!dirty || window.confirm('Discard unsaved changes?'))
                  editor('', null);
              }}
            >
              Close editor
            </button>
          </div>
        </fieldset>
      </section>
    );
  return (
    <section className="os-card os-form os-finish">
      <h2>Assessments</h2>
      <p>
        Review the selected lessons first. Only a whole-course final can qualify
        students for a certificate. Written and practical responses go to the
        marking queue.
      </p>
      <fieldset disabled={locked || entries.length >= 5}>
        <div className="os-columns">
          <label>
            Assessment type
            <select
              value={kind}
              onChange={(e) => {
                setKind(e.target.value);
                if (e.target.value === 'final') setScope('');
              }}
            >
              {Object.entries(kinds).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Required lessons
            <select
              disabled={kind === 'final'}
              value={scope}
              onChange={(e) => setScope(e.target.value)}
            >
              <option value="">Entire course</option>
              {draft.outline?.modules.map((m, i) => (
                <option key={m.stable_id} value={i}>
                  {m.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Questions to generate
            <input
              type="number"
              min="1"
              max="20"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </label>
          <label>
            Difficulty
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              {['beginner', 'intermediate', 'advanced', 'mixed'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="os-types">
          {Object.entries(labels).map(([x, v]) => (
            <label key={x}>
              <input
                type="checkbox"
                checked={types.includes(x)}
                onChange={(e) =>
                  setTypes((old) =>
                    e.target.checked ? [...old, x] : old.filter((t) => t !== x),
                  )
                }
              />
              {v}
            </label>
          ))}
        </div>
        <div className="os-actions">
          <button
            className="os-primary"
            disabled={
              !types.length ||
              count < 1 ||
              count > 20 ||
              !Number.isInteger(count)
            }
            onClick={() => {
              if (
                window.confirm(
                  'Send reviewed lesson content to OpenAI? Each dispatched attempt uses one allowance and may incur a charge.',
                )
              )
                exec(
                  () =>
                    api.post(base + '/generate-assessment', {
                      revision: draft.revision,
                      ...spec,
                      count,
                      difficulty,
                      types,
                    }),
                  'Assessment queued.',
                );
            }}
          >
            Generate assessment
          </button>
          <button
            onClick={() =>
              editor('new', {
                title: '',
                instructions: '',
                questions: [question(types[0] || 'mcq')],
              })
            }
          >
            Write assessment
          </button>
        </div>
      </fieldset>
      {entries.map((a) => (
        <details key={a.id}>
          <summary>
            <MathText value={a.assessment.title} /> ·{' '}
            {a.stale
              ? 'Lessons changed'
              : a.reviewed
                ? 'Reviewed'
                : 'Review required'}
          </summary>
          <p>
            <MathText value={a.assessment.instructions} />
          </p>
          {a.stale && (
            <div className="os-info">
              Review the lessons in this assessment. If their content or order
              changed, replace this assessment before submission.
            </div>
          )}
          {a.assessment.questions.map((q, i) => (
            <article className="os-prompt" key={i}>
              <strong>
                {i + 1}. <MathText value={q.question} /> ({q.points}{' '}
                {q.points === 1 ? 'point' : 'points'})
              </strong>
              <ul>
                {q.options.map((o, j) => (
                  <li key={j}>
                    {j + 1}. <MathText value={o} />
                  </li>
                ))}
              </ul>
              <p>
                Answer · <MathText value={q.correct_answer} />
              </p>
              <p>
                Explanation · <MathText value={q.explanation} />
              </p>
              {q.rubric && (
                <p>
                  Rubric · <MathText value={q.rubric} />
                </p>
              )}
            </article>
          ))}
          <div className="os-actions">
            <button
              disabled={locked}
              onClick={() => editor(a.id, a.assessment)}
            >
              Edit and review
            </button>
            <button onClick={() => download(a)}>Export private JSON</button>
            <button
              disabled={disabled}
              onClick={() => {
                if (window.confirm('Delete this private assessment?'))
                  exec(
                    () =>
                      api.delete(base + '/assessments/' + a.id, {
                        params: { revision: draft.revision },
                      }),
                    'Assessment deleted.',
                  );
              }}
            >
              Delete
            </button>
          </div>
        </details>
      ))}
    </section>
  );
}
