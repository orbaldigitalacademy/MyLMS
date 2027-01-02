import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { MathText } from './AssessmentMath';

const adminPath = (id) =>
  '/quizzes/admin/' + encodeURIComponent(id) + '/worked-explanations';

export function ExplanationSettings({ quizId }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirmed, confirm] = useState(false);
  const [problem, setProblem] = useState('');
  const [limit, setLimit] = useState(10);
  const load = async () => {
    setBusy(true);
    setProblem('');
    confirm(false);
    setLimit(10);
    setData(null);
    try {
      const res = await api.get(adminPath(quizId));
      setData(res.data);
    } catch {
      setProblem(
        'Could not load the explanations. Check the API deployment and your permissions.',
      );
    } finally {
      setBusy(false);
    }
  };
  const change = async () => {
    if (busy || (!data.enabled && !confirmed)) return;
    setBusy(true);
    setProblem('');
    try {
      const res = await api.put(adminPath(quizId), {
        enabled: !data.enabled,
        preview: data.preview,
        revision: data.revision,
      });
      setData({ ...data, ...res.data });
      confirm(false);
    } catch {
      setProblem(
        'Could not confirm the setting. Reload and check the current version.',
      );
    } finally {
      setBusy(false);
    }
  };
  const hasWork = data?.questions.some((q) => q.explanation);
  return (
    <details
      className="oda-worked oda-bank-summary"
      onToggle={(e) => {
        if (e.currentTarget === e.target && e.currentTarget.open && !busy)
          load();
      }}
    >
      <summary>Questions and worked explanations</summary>
      {busy && <p role="status">Checking explanation settings…</p>}
      {problem && (
        <div role="alert">
          {problem}{' '}
          <button type="button" onClick={load} disabled={busy}>
            Reload
          </button>
        </div>
      )}
      {data && !problem && (
        <>
          <div className="oda-release-note" role="status">
            <strong>
              {data.enabled
                ? 'Shared after the last graded attempt'
                : 'Private'}
            </strong>
            <p>
              Students can only review explanations for their own assigned
              questions after all permitted attempts are used and graded. A
              worked explanation can reveal the solution.
            </p>
          </div>
          {data.enabled && (
            <button type="button" disabled={busy} onClick={change}>
              Stop sharing explanations
            </button>
          )}
          {data.questions.slice(0, limit).map((q, i) => (
            <article key={i}>
              <strong>
                {i + 1}. <MathText value={q.question} />
              </strong>
              {q.options?.map((o, j) => (
                <div key={j}>
                  {String.fromCharCode(65 + j)}. <MathText value={o} />
                </div>
              ))}
              {q.explanation ? (
                <div className="oda-solution">
                  <MathText value={q.explanation} />
                </div>
              ) : (
                <small>No explanation saved.</small>
              )}
            </article>
          ))}
          {limit < data.questions.length ? (
            <button type="button" onClick={() => setLimit(limit + 10)}>
              Show more questions
            </button>
          ) : (
            hasWork &&
            !data.enabled && (
              <>
                <label className="oda-release-choice">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    disabled={busy}
                    onChange={(e) => confirm(e.target.checked)}
                  />
                  I have checked these explanations for student release after
                  the last graded attempt.
                </label>
                <button
                  className="oda-share"
                  type="button"
                  onClick={change}
                  disabled={busy || !confirmed}
                >
                  Share worked explanations
                </button>
              </>
            )
          )}
        </>
      )}
    </details>
  );
}

export function WorkedExplanations({ quizId, refresh = 0 }) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    setResult(null);
    if (quizId) {
      api
        .get('/quizzes/' + encodeURIComponent(quizId) + '/worked-explanations')
        .then(({ data }) => {
          if (active && data?.items?.length)
            setResult({ quizId, items: data.items });
        })
        .catch(() => {
          // An unavailable optional review must not replace a saved result.
          if (active) setResult(null);
        });
    }
    return () => {
      active = false;
    };
  }, [quizId, refresh]);
  if (!result || result.quizId !== quizId) return null;
  return (
    <details className="oda-worked oda-bank-summary">
      <summary>Review worked explanations</summary>
      {result.items.map((group) => (
        <div key={group.number}>
          <h3>Attempt {group.number}</h3>
          {group.questions.map((q) => (
            <article key={q.position}>
              <strong>
                {q.position}. <MathText value={q.question} />
              </strong>
              <div className="oda-solution">
                <MathText value={q.explanation} />
              </div>
            </article>
          ))}
        </div>
      ))}
    </details>
  );
}
