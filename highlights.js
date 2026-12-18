export function syntaxText(el, pattern, classify) {
  const text = el.textContent;
  const out = document.createDocumentFragment();
  let cursor = 0;
  for (const m of text.matchAll(pattern)) {
    const kind = classify(m[0], m);
    if (!kind) continue;
    const span = document.createElement('span');
    span.className = 'syntax-' + kind;
    span.textContent = m[0];
    out.append(text.slice(cursor, m.index), span);
    cursor = m.index + m[0].length;
  }
  if (cursor) {
    out.append(text.slice(cursor));
    el.replaceChildren(out);
  }
}

function pythonTokens() {
  const tokens = /#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|[()[\]{}=<>+*/%!:|&^-]/g;
  const keywords = new Set('and as break class continue def elif else except finally for from if import in is lambda not or pass raise return try while with yield'.split(' '));
  const calls = new Set('print sum len set list dict int type str float bool min max iter next all any isinstance enumerate zip range sorted open Counter defaultdict deque nlargest strip lstrip rstrip split join get items values keys copy append extend upper lower add pop popleft partition sort loads reader strptime strftime fromisoformat isoformat timedelta weekday monthrange most_common match fullmatch sub'.split(' '));
  const controls = new Set('break continue elif else except finally for from if import lambda pass raise return try while with yield'.split(' '));
  const types = new Set('Counter defaultdict deque ValueError TypeError KeyError JSONDecodeError datetime date timedelta'.split(' '));
  function classify(word, match) {
    if (word.startsWith('#')) return 'comment';
    if (/^['"]/.test(word)) return 'string';
    if (/^\d/.test(word)) return 'number';
    if (word === '(' || word === ')') return 'paren';
    if (word === '[' || word === ']') return 'square';
    if (word === '{' || word === '}') return 'brace';
    if (/^[^\w]/.test(word)) return 'operator';
    const token = word;
    if (['True', 'False', 'None'].includes(token)) return 'value';
    if (controls.has(token)) return 'control';
    if (types.has(token)) return 'type';
    if (calls.has(token) && (!match || match.input[match.index + word.length] === '(')) return 'call';
    if (keywords.has(token)) return 'key';
    if (match && /^=(?!=)/.test(match.input.slice(match.index + word.length))) return 'argument';
    if (match) return match.input[match.index + word.length] === '(' ? 'call' : 'name';
  }
  return { tokens, classify };
}

const { tokens, classify } = pythonTokens();

export function highlightPython(el) {
  syntaxText(el, tokens, classify);
}

export function highlightLesson(article) {
  for (const cell of article.querySelectorAll('table:not(.reference) td')) {
    if (/^\[.*\]$/.test(cell.textContent)) highlightPython(cell);
    else highlightValue(cell);
  }
  for (const el of article.querySelectorAll('pre code, .reference td:first-child')) {
    highlightPython(el);
  }
  for (const el of article.querySelectorAll('p, .reference td:last-child')) {
    syntaxText(el, /\b(?:None|True|False|Counter|defaultdict|ValueError|TypeError|KeyError|JSONDecodeError|enumerate|isinstance|zip|deque|nlargest|[a-z_]+(?=\())\b/g, word => classify(word) || 'call');
  }
}

// Color whole data values only. Keep explanatory prose and raw text intact.
export function highlightValue(cell) {
  const value = cell.textContent.trim();
  if (/^(?:null|none|true|false)$/i.test(value)) cell.dataset.kind = 'value';
  else if (/^[+-]?\d+(?:\.\d+)?%?$/.test(value)) cell.dataset.kind = 'number';
  else if (/^(?:\d{4}-\d\d-\d\d(?:[T ].*)?|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4})$/.test(value)) cell.dataset.kind = 'date';
  else if (/^(?:[A-Z][a-z]{2} \d{1,2}, )?\d\d?:\d\d(?:[:. +Z-].*)?$/.test(value)) cell.dataset.kind = 'time';
  else if (/^(?:INTEGER|INT|TEXT|BIGINT|NUMERIC|DATE|TIMESTAMP|BOOLEAN|VARCHAR|DECIMAL)(?:\([\d, ]+\))?$/.test(value)) cell.dataset.kind = 'type';
}
