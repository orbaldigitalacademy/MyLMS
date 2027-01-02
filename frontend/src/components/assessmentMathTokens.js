// Tokenize only explicit math. Answers, ordinary text, Markdown punctuation,
// prices, and JSON-imported source must never be rewritten for comparison.
const MAX_EQUATIONS = 64;
const ticks = String.fromCharCode(96);

function closeAt(s, from, close) {
  for (let i = from; i < s.length; i++) {
    if (close === '$' && (s[i] === '\n' || s[i] === '\r')) return -1;
    if (s.startsWith(close, i)) {
      // An amount such as "$20 and $30" must stay literal.
      if (close === '$' && (/\s/.test(s[i - 1]) || s[i + 1] === '$')) return -1;
      return i;
    }
    if (s[i] === '\\') i++;
  }
  return -1;
}

export function mathTokens(s) {
  const out = [];
  let start = 0,
    count = 0;
  for (let i = 0; i < s.length && count < MAX_EQUATIONS;) {
    if (s[i] === ticks) {
      let end = i + 1;
      while (s[end] === ticks) end++;
      const next = s.indexOf(s.slice(i, end), end);
      i = next < 0 ? end : next + end - i;
      continue;
    }
    let open, close;
    if (s.startsWith('\\(', i)) {
      open = '\\(';
      close = '\\)';
    } else if (s.startsWith('\\[', i)) {
      open = '\\[';
      close = '\\]';
    } else if (s[i] === '$') {
      open = close = s[i + 1] === '$' ? '$$' : '$';
      if (open === '$' && /\s/.test(s[i + 1] || ' ')) {
        i++;
        continue;
      }
    } else {
      i += s[i] === '\\' ? 2 : 1;
      continue;
    }
    const body = i + open.length;
    const end = closeAt(s, body, close);
    if (end < 0) {
      // Unfinished double delimiters must not consume a later unrelated formula.
      i = body;
      continue;
    }
    const tex = s.slice(body, end).trim();
    if (!tex) {
      i = end + close.length;
      continue;
    }
    if (start < i) out.push(s.slice(start, i));
    start = end + close.length;
    out.push({
      tex,
      display: open === '$$' || open === '\\[',
      source: s.slice(i, start),
    });
    i = start;
    count++;
  }
  if (start < s.length) out.push(s.slice(start));
  return out;
}

export const containsMath = (s) =>
  typeof s === 'string' &&
  /[$\\]/.test(s) &&
  mathTokens(s).some((x) => typeof x !== 'string');
