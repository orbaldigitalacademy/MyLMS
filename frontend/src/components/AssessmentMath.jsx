import React, { memo, useId, useLayoutEffect, useRef, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { mathTokens, containsMath } from './assessmentMathTokens';
import './assessmentMath.css';

// KaTeX owns only this node. Unrecognised or invalid input remains visible
// as text. No user-supplied HTML or URL is handed to React as markup.
const Formula = memo(function Formula({ tex, source, display }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    node.replaceChildren();
    node.removeAttribute('data-invalid');
    node.removeAttribute('title');
    try {
      if (
        tex.length > 4096 ||
        /\\(?:href|url|includegraphics|html\w*|gdef|def|let|newcommand|renewcommand|providecommand|global|require)\b/.test(
          tex,
        )
      )
        throw Error('Unsupported expression');
      katex.render(tex, node, {
        displayMode: display,
        output: 'htmlAndMathml',
        trust: false,
        throwOnError: true,
        strict: 'error',
        maxExpand: 400,
        maxSize: 12,
        macros: {},
      });
    } catch {
      node.textContent = source;
      node.dataset.invalid = 'true';
      node.title = 'Equation shown as text. Check the LaTeX syntax.';
    }
  }, [tex, source, display]);
  return (
    <span
      ref={ref}
      className={display ? 'oda-formula oda-formula-block' : 'oda-formula'}
    />
  );
});

export const MathText = memo(function MathText({ value }) {
  const text = String(value ?? '');
  if (!text) return null;
  return (
    <span className="oda-math">
      {mathTokens(text).map((part, i) =>
        typeof part === 'string' ? part : <Formula key={i} {...part} />,
      )}
    </span>
  );
});

// These examples are for authors only. Student fields provide delimiters
// and a preview, never hints, equations from the bank or an answer key.
const examples = [
  [
    'Mathematics',
    [
      ['Fraction', String.raw`\frac{a}{b}`],
      ['Quadratic formula', String.raw`x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}`],
      ['Derivative', String.raw`\frac{d}{dx}x^n=nx^{n-1}`],
      ['Definite integral', String.raw`\int_a^b f(x)\,dx`],
      ['Matrix', String.raw`\begin{pmatrix} a & b \\ c & d \end{pmatrix}`],
    ],
  ],
  [
    'Statistics',
    [
      ['Sample mean', String.raw`\bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i`],
      [
        'Sample variance',
        String.raw`s^2=\frac{\sum_{i=1}^{n}(x_i-\bar{x})^2}{n-1}`,
      ],
      ['Standard error', String.raw`\mathrm{SE}(\bar{X})=\frac{s}{\sqrt{n}}`],
      [
        'Conditional probability',
        String.raw`P(A\mid B)=\frac{P(A\cap B)}{P(B)}`,
      ],
      [
        'Chi-square statistic',
        String.raw`\chi^2=\sum_{i=1}^{k}\frac{(O_i-E_i)^2}{E_i}`,
      ],
    ],
  ],
  [
    'Biostatistics',
    [
      ['Odds ratio', String.raw`\mathrm{OR}=\frac{ad}{bc}`],
      [
        'Kaplan–Meier estimator',
        String.raw`\widehat{S}(t)=\prod_{t_i\le t}\left(1-\frac{d_i}{n_i}\right)`,
      ],
      ['Cox model', String.raw`h(t\mid x)=h_0(t)\exp(\beta^\top x)`],
      ['Hazard ratio', String.raw`\mathrm{HR}=\exp(\beta)`],
      [
        '95% Wald interval for HR',
        String.raw`\exp\!\left(\hat{\beta}\pm 1.96\,\mathrm{SE}(\hat{\beta})\right)`,
      ],
    ],
  ],
];

export function MathPreview({ value, label = 'Preview' }) {
  if (!containsMath(value)) return null;
  return (
    <div className="oda-math-preview">
      <small>{label}</small>
      <MathText value={value} />
      <span className="oda-math-warning">
        Check the highlighted LaTeX. This expression will appear as text.
      </span>
    </div>
  );
}

export function MathField({
  id,
  label,
  value = '',
  onChange,
  student = false,
  single = false,
  controls = true,
  rows = 2,
  className = '',
  ...props
}) {
  const ref = useRef(null);
  const tag = useId();
  const fieldId = id || tag;
  const [show, toggle] = useState(false);
  const [notice, say] = useState('');
  const selectionAfterInsert = useRef(null);
  // Restore the selection as part of this edit, before a subsequent keystroke.
  useLayoutEffect(() => {
    const pending = selectionAfterInsert.current;
    selectionAfterInsert.current = null;
    if (!pending || ref.current?.value !== pending.result) return;
    ref.current.focus({ preventScroll: true });
    ref.current.setSelectionRange(pending.from, pending.to);
  });
  const Control = single ? 'input' : 'textarea';
  const name = label || props['aria-label'] || props.placeholder || 'field';
  const insert = (display, example = '') => {
    const field = ref.current;
    const a = field.selectionStart ?? value.length;
    const b = field.selectionEnd ?? a;
    const selected = value.slice(a, b);
    const parts = mathTokens(selected);
    const wrapped = parts.length === 1 && typeof parts[0] !== 'string';
    const selection = example || (wrapped ? parts[0].tex : selected);
    const marker = display ? '$$' : '$';
    const result =
      value.slice(0, a) + marker + selection + marker + value.slice(b);
    if (props.maxLength && result.length > props.maxLength) {
      say('This equation exceeds the character limit.');
      return;
    }
    say('');
    selectionAfterInsert.current = {
      result,
      from: selection ? a : a + marker.length,
      to: selection
        ? a + selection.length + 2 * marker.length
        : a + marker.length,
    };
    if (result === value) {
      selectionAfterInsert.current = null;
      field.focus({ preventScroll: true });
      field.setSelectionRange(a, b);
      return;
    }
    onChange(result);
  };

  return (
    <div className={`oda-math-field ${className}`}>
      <div className="oda-math-label">
        {label && <label htmlFor={fieldId}>{label}</label>}
        {controls && !props.disabled && (
          <button
            type="button"
            className="oda-equation-toggle"
            title={'Equation for ' + name}
            aria-expanded={show}
            aria-controls={fieldId + '-tools'}
            onClick={() => toggle(!show)}
          >
            <span aria-hidden="true">
              ƒ<span>𝑥</span>
            </span>{' '}
            Equation
          </button>
        )}
      </div>
      <Control
        {...props}
        {...(!single && { rows })}
        id={fieldId}
        ref={ref}
        value={value}
        onChange={(e) => {
          say('');
          onChange(e.target.value);
        }}
      />
      {controls && !props.disabled && show && (
        <div id={fieldId + '-tools'} className="oda-equation-tools">
          <div>
            <button type="button" onClick={() => insert(false)}>
              Inline
            </button>
            <button type="button" onClick={() => insert(true)}>
              Display
            </button>
            {!student && (
              <select
                value=""
                aria-label="Insert example"
                onChange={(e) => {
                  if (e.target.value) insert(false, e.target.value);
                }}
              >
                <option value="">Insert example…</option>
                {examples.map(([group, entries]) => (
                  <optgroup key={group} label={group}>
                    {entries.map(([title, expression]) => (
                      <option key={title} value={expression}>
                        {title}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            )}
          </div>
          <small>
            Select LaTeX to wrap it, or place the cursor where the equation
            should go. Use <code>$…$</code> inline or <code>$$…$$</code> on a
            separate line.
          </small>
        </div>
      )}
      {notice && <small role="alert">{notice}</small>}
      <MathPreview value={value} />
    </div>
  );
}
