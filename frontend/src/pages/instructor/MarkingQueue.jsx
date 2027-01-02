import { MathText, MathField } from '../../components/AssessmentMath';
import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { errorText } from '../../services/studioApi';
import './studioFinish.css';

function Mark({ row, submit, busy }) {
  const [marks, set] = useState({}),
    [feedback, comment] = useState('');
  const total = Object.values(marks).reduce(
    (s, m) => s + Number(m),
    row.automatic_points,
  );
  const complete = row.questions.every(
    (q) => marks[q.id] != null && marks[q.id] !== '',
  );
  return (
    <details>
      <summary>
        <MathText value={row.title} /> ·{' '}
        {new Date(row.submitted_at).toLocaleString()}
      </summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (
            window.confirm('Submit these marks? This will finalize the result.')
          )
            submit(row.id, {
              points: Object.fromEntries(
                Object.entries(marks).map(([k, v]) => [k, Number(v)]),
              ),
              feedback,
              confirmed: true,
            });
        }}
      >
        <fieldset disabled={busy}>
          {row.questions.map((q, i) => (
            <article className="os-prompt" key={q.id}>
              <h3>
                {i + 1}. <MathText value={q.question} />
              </h3>
              <p>
                Rubric · <MathText value={q.rubric} />
              </p>
              <blockquote>
                <MathText value={q.answer || 'No response'} />
              </blockquote>
              <label>
                Marks out of {q.points}
                <input
                  required
                  type="number"
                  min="0"
                  max={q.points}
                  value={marks[q.id] ?? ''}
                  onChange={(e) => set({ ...marks, [q.id]: e.target.value })}
                />
              </label>
            </article>
          ))}
          <MathField
            label="Feedback to student"
            required
            minLength={2}
            maxLength={2000}
            rows={4}
            value={feedback}
            onChange={comment}
          />
          <strong>
            {row.automatic_points} automatic{' '}
            {row.automatic_points === 1 ? 'point' : 'points'} ·{' '}
            {complete
              ? total + ' / ' + row.total_points + ' overall'
              : 'Mark all written questions'}
          </strong>
          <div className="os-actions">
            <button
              className="os-primary"
              disabled={!complete || feedback.trim().length < 2}
            >
              Submit marks
            </button>
          </div>
        </fieldset>
      </form>
    </details>
  );
}
export default function MarkingQueue() {
  const [data, set] = useState(null),
    [skip, page] = useState(0),
    [busy, wait] = useState(false),
    [error, fail] = useState(''),
    [notice, say] = useState('');
  const load = useCallback(async () => {
    fail('');
    try {
      const { data } = await api.get('/ai-courses/marking', {
        params: { skip },
      });
      set(data);
      if (!data.items.length && skip) page(Math.max(skip - 10, 0));
    } catch (e) {
      fail(errorText(e));
    }
  }, [skip]);
  useEffect(() => {
    load();
  }, [load]);
  const submit = async (id, values) => {
    wait(true);
    fail('');
    say('');
    try {
      const { data } = await api.post(
        '/ai-courses/marking/' + encodeURIComponent(id),
        values,
      );
      say(
        'Marked · ' +
          data.score +
          '% · ' +
          (data.passed ? 'Passed' : 'Below pass mark'),
      );
      await load();
    } catch (e) {
      fail(errorText(e));
    } finally {
      wait(false);
    }
  };
  return (
    <section className="os-card os-form os-finish">
      <div className="os-header">
        <h2>Marking queue</h2>
        <div className="os-actions">
          <button disabled={busy} onClick={load}>
            Refresh marking queue
          </button>
        </div>
      </div>
      {error && (
        <p className="os-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="os-info" role="status">
          {notice}
        </p>
      )}
      {data && (
        <>
          <p>
            {data.total
              ? data.total +
                (data.total === 1 ? ' submission' : ' submissions') +
                ' awaiting marks'
              : 'No written work awaiting marks.'}
          </p>
          {data.items.map((row) => (
            <Mark key={row.id} row={row} busy={busy} submit={submit} />
          ))}
          {data.total > 10 && (
            <div className="os-actions">
              <button disabled={!skip || busy} onClick={() => page(skip - 10)}>
                Previous
              </button>
              <button
                disabled={busy || skip + 10 >= data.total}
                onClick={() => page(skip + 10)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
