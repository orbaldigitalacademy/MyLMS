import { MathText } from '../components/AssessmentMath';
import { WorkedExplanations } from './WorkedExplanations';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quizzesAPI } from '../services/api';

export default function StudioAssessments({ courseId, completed }) {
  const [items, setItems] = useState([]),
    [error, fail] = useState(false),
    [refresh, reload] = useState(0);
  useEffect(() => {
    let live = true;
    fail(false);
    quizzesAPI
      .getByCourse(courseId)
      .then(({ data }) => {
        if (live) setItems(data.filter((a) => a.studio_managed));
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, [courseId, completed, refresh]);
  const anchor = React.useRef(null),
    scrolled = React.useRef(false);
  useEffect(() => {
    if (
      items.length &&
      window.location.hash === '#assessments' &&
      !scrolled.current
    ) {
      scrolled.current = true;
      anchor.current?.scrollIntoView({ block: 'start' });
    }
  }, [items]);
  if (error)
    return (
      <div role="alert" className="p-4">
        Could not load assessments.{' '}
        <button className="underline" onClick={() => reload(refresh + 1)}>
          Retry
        </button>
      </div>
    );
  if (!items.length) return null;
  return (
    <section
      ref={anchor}
      id="assessments"
      aria-label="Course assessments"
      className="border-t p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Course assessments</h2>
        <button
          onClick={() => reload(refresh + 1)}
          className="text-sm underline"
        >
          Refresh results
        </button>
      </div>
      {items.map((x) => {
        const pending = x.attempts.some((a) => a.grading_status === 'pending');
        const passed = x.attempts.some((a) => a.passed);
        const reason = x.missing_lessons
          ? 'Complete ' +
            x.missing_lessons +
            ' more lesson' +
            (x.missing_lessons === 1 ? '' : 's')
          : pending
            ? 'Awaiting marking'
            : x.paused && !x.in_progress
              ? 'New attempts paused'
              : !x.attempts_remaining
                ? 'No attempts remaining'
                : null;
        return (
          <article
            className="border rounded-lg p-4 space-y-2 break-words"
            key={x.id}
          >
            <p className="text-xs font-bold uppercase text-[#07509A]">
              {x.kind === 'final' ? 'Final examination' : x.kind}
              {passed ? ' · Passed' : ''}
            </p>
            <h3 className="font-semibold">
              <MathText value={x.title} />
            </h3>
            <p className="text-sm">
              {x.duration_minutes} minutes · Pass at {x.passing_score}% ·{' '}
              {x.attempts_remaining}{' '}
              {x.attempts_remaining === 1 ? 'attempt' : 'attempts'} left
            </p>
            {x.attempts.map((a, i) => (
              <div key={a.id} className="text-sm bg-slate-50 rounded p-3">
                Attempt {x.attempts.length - i} ·{' '}
                {a.grading_status === 'pending'
                  ? 'Awaiting marking'
                  : a.score +
                    '% · ' +
                    (a.passed ? 'Passed' : 'Below pass mark')}
                {a.feedback && (
                  <p className="whitespace-pre-wrap mt-1">
                    <MathText value={a.feedback} />
                  </p>
                )}
              </div>
            ))}
            {!pending &&
              !x.in_progress &&
              !x.attempts_remaining &&
              x.attempts.length > 0 && (
                <WorkedExplanations quizId={x.id} refresh={refresh} />
              )}
            {reason ? (
              <p className="text-sm font-medium">{reason}</p>
            ) : (
              <Link
                className="inline-block px-4 py-2 rounded bg-[#102B5B] text-white text-sm"
                to={'/dashboard/quiz/' + x.id}
              >
                {x.in_progress
                  ? 'Resume assessment'
                  : x.attempts.length
                    ? 'Start another attempt'
                    : 'Start assessment'}
              </Link>
            )}
          </article>
        );
      })}
    </section>
  );
}
