import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Layers,
} from 'lucide-react';
import './studioLearning.css';

export const fee = (value) =>
  value ? '₦' + Number(value).toLocaleString('en-NG') : 'Free';

const safeComponents = {
  img: ({ alt }) => (alt ? <span>{alt}</span> : null),
  a: ({ href, children }) =>
    /^https:\/\//i.test(href || '') ? (
      <a href={href} target="_blank" rel="noreferrer noopener">
        {children}
      </a>
    ) : (
      <span>{children}</span>
    ),
  table: ({ children }) => (
    <div className="oda-table">
      <table>{children}</table>
    </div>
  ),
};

export function LessonReading({ lesson }) {
  return (
    <article className="oda-reader" data-testid="lesson-reading">
      <div className="oda-kicker">
        Module {lesson.module_number} · Lesson {lesson.lesson_number} ·{' '}
        {lesson.duration_minutes} min
      </div>
      <h2>{lesson.title}</h2>
      {lesson.learning_objectives?.length > 0 && (
        <section>
          <strong>By the end of this lesson</strong>
          <ul>
            {lesson.learning_objectives.map((obj, i) => (
              <li key={i}>{obj}</li>
            ))}
          </ul>
        </section>
      )}
      {lesson.content_text ? (
        <ReactMarkdown
          skipHtml
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[
            [
              rehypeKatex,
              {
                trust: false,
                maxExpand: 500,
                maxSize: 15,
                throwOnError: false,
              },
            ],
          ]}
          components={safeComponents}
        >
          {lesson.content_text}
        </ReactMarkdown>
      ) : (
        <p role="alert">
          This lesson could not be loaded. Refresh the page or check your course
          access.
        </p>
      )}
    </article>
  );
}

function weekText(m) {
  return m.start_week === m.end_week
    ? 'Week ' + m.start_week
    : 'Weeks ' + m.start_week + '–' + m.end_week;
}

// Both surfaces intentionally share this field list. Never render private draft data here.
export function StudentListing({ course, lessons, children }) {
  const modules = new Map();
  for (const lesson of lessons) {
    if (!modules.has(lesson.module_id)) modules.set(lesson.module_id, []);
    modules.get(lesson.module_id).push(lesson);
  }
  return (
    <div className="oda-listing">
      <header>
        <div>
          <div className="oda-kicker">
            {course.category} · {course.level}
          </div>
          <h1>{course.title}</h1>
          <p>{course.short_description}</p>
          <p>
            Instructor <strong>{course.instructor_name}</strong>
          </p>
        </div>
        {course.image_url && (
          <img
            src={course.image_url}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        )}
      </header>
      <div className="oda-facts">
        <span>
          <CalendarDays size={17} />
          {course.duration}
        </span>
        <span>
          <Layers size={17} />
          {modules.size} {modules.size === 1 ? 'module' : 'modules'}
        </span>
        <span>
          <BookOpen size={17} />
          {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}
        </span>
        <span>
          <Clock3 size={17} />
          {course.duration_minutes} min
        </span>
      </div>
      <div className="oda-offer">
        <strong>{fee(course.price)}</strong>
        {children}
      </div>
      <section>
        <h2>About this course</h2>
        <p style={{ whiteSpace: 'pre-line' }}>{course.full_description}</p>
        <h2>What you’ll learn</h2>
        {course.learning_outcomes.map((item, i) => (
          <div className="oda-outcome" key={i}>
            <CheckCircle2 size={18} />
            {item}
          </div>
        ))}
        {course.requirements?.length > 0 && (
          <>
            <h2>Before you start</h2>
            <ul>
              {course.requirements.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </>
        )}
        <h2>Course curriculum</h2>
        {Array.from(modules.entries()).map(([key, items], i) => {
          const m = items[0];
          return (
            <details key={key} open={i === 0}>
              <summary>
                <strong>
                  {m.module_number}. {m.module_title}
                </strong>{' '}
                <small>{weekText(m)}</small>
              </summary>
              {items.map((l) => (
                <div className="oda-unit" key={l.id}>
                  <strong>
                    {l.module_number}.{l.lesson_number} &nbsp;{l.title}
                  </strong>{' '}
                  <small>{l.duration_minutes} min</small>
                  <p>{l.description}</p>
                </div>
              ))}
            </details>
          );
        })}
      </section>
    </div>
  );
}
