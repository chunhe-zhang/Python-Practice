import { records } from './records.js?v=4';
import { makeExamplesEditable } from './example-editor.js?v=5';
import { highlightLesson, highlightPython } from './highlights.js?v=2';
import { referenceRows } from './quick-reference.js?v=1';
import { isSolved, lessonDone } from './progress.js?v=5';
import { chapters, topics, practice as practiceItems } from './lessons.js?v=4';
import { formatLabels, exerciseUrl, loadBank, selection, matchesSearch, draw, loadMock, saveMock } from './bank.js?v=4';

const params = new URLSearchParams(location.search);
const mode = params.get('mode') || 'learn';
const page = document.querySelector('#page');

function node(tag, value = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}

function link(href, value, className = '') {
  const element = node('a', value, className);
  element.href = href;
  return element;
}

function heading(title, description = '') {
  const block = node('div', '', 'page-heading');
  block.append(node('h1', title));
  if (description) block.append(node('p', description, 'muted'));
  page.append(block);
}

const symbols = [
  'M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
  'M3 8V5h18v3M12 5v14M8 19h8',
  'M5 9h16M3 15h16M10 3 6 21M18 3l-4 18',
  'M4 5h16v16H4z M4 10h16 M8 3v4m8-4v4 M8 14h2m4 0h2m-8 3h2',
  'M3 5h1m3 0h13M3 11h1m3 0h4M3 17h1m3 0h3m10-2a4 4 0 1 1-8 0 4 4 0 0 1 8 0m-1 3 3 3',
  'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  'M8 4H4v16h4M16 4h4v16h-4M8 12l3 3 5-6',
  'M4 7h6M7 4v6M14 7h6M5 15l4 4m0-4-4 4m9-4h6m-6 4h6'
];

const tracks = { knowledge: 'Knowledge', patterns: 'Patterns' };
const track = Object.hasOwn(tracks, params.get('track')) ? params.get('track') : 'all';
const visible = lessons => track === 'all' ? lessons : lessons.filter(t => t.track === track);
const learnURL = (key, value, filter = track) => {
  const query = new URLSearchParams();
  if (key) query.set(key, value);
  if (filter !== 'all') query.set('track', filter);
  return query.size ? '?' + query : './';
};

function trackPicker(chapter) {
  const bar = node('nav', '', 'track-picker');
  bar.setAttribute('aria-label', 'Filter lessons');
  const lessons = chapter?.parts || topics;
  for (const [key, name] of Object.entries({ all: 'All', ...tracks })) {
    const count = lessons.filter(t => key === 'all' || t.track === key).length;
    if (!count) continue;
    const option = link(learnURL(chapter && 'chapter', chapter?.id, key), name);
    option.dataset.track = key;
    option.append(node('span', String(count)));
    if (track === key) option.setAttribute('aria-current', 'page');
    bar.append(option);
  }
  return bar;
}

function renderMeters(container, lessons) {
  const rows = [];
  for (const [key, name] of Object.entries(tracks)) {
    const group = lessons.filter(t => t.track === key);
    if (!group.length) continue;
    const done = group.filter(lessonDone).length;
    const meter = node('div', '', 'track-meter');
    const bar = node('progress');
    bar.max = group.length;
    bar.value = done;
    bar.setAttribute('aria-label', name + ' lessons completed');
    meter.dataset.track = key;
    meter.classList.toggle('finished', done === group.length);
    meter.append(node('span', name), bar, node('span', done + ' / ' + group.length));
    rows.push(meter);
  }
  container.replaceChildren(...rows);
}

const resumeKey = 'python-practice:live-topic';

function overview() {
  page.classList.add('overview');
  const lead = node('section', '', 'course-progress');
  lead.setAttribute('aria-label', 'Learning progress');
  page.append(lead);
  const pathInfo = node('div', '', 'path-info');
  const resume = link('./', '', 'cta');
  resume.id = 'resume';
  pathInfo.append(resume, node('span', '', 'path-status'));
  lead.append(pathInfo);
  if (track === 'all') lead.append(node('div', '', 'path-meters'));
  const line = node('div', '', 'section-line');
  line.append(node('h1', 'Chapters'), trackPicker());
  page.append(line);
}

function showQuestions(container, finished, total) {
  const percent = total ? Math.round(100 * finished / total) : 0;
  const label = total + (total === 1 ? ' question' : ' questions') + ' · ' + finished + ' solved';
  container.classList.add('study-progress');
  container.replaceChildren(node('span', label));
  if (!total) return;
  const bar = node('progress');
  bar.max = total;
  bar.value = finished;
  bar.setAttribute('aria-label', 'Questions solved in this view');
  const figure = node('strong', percent + '%');
  figure.setAttribute('aria-hidden', 'true');
  container.append(figure, bar);
  container.classList.toggle('finished', finished === total);
}

function showLessons(container, lessons) {
  const done = lessons.filter(lessonDone).length;
  const total = lessons.length;
  container.classList.add('study-progress');
  container.classList.toggle('finished', done === total);
  const label = node('span', done + ' / ' + total + (track === 'all' ? ' lessons completed' : ' ' + tracks[track] + ' completed'));
  const percent = node('strong', Math.round(100 * done / total) + '%');
  percent.setAttribute('aria-hidden', 'true');
  const bar = node('progress');
  bar.max = total;
  bar.value = done;
  bar.setAttribute('aria-label', 'Lessons completed');
  container.replaceChildren(label, percent, bar);
}

function refreshPath() {
  const meter = page.querySelector('.chapter-meter');
  if (meter) {
    const chapter = chapters.find(c => c.id === meter.dataset.section);
    showLessons(meter, visible(chapter.parts));
    for (const group of page.querySelectorAll('.group-meter')) {
      renderMeters(group, chapter.parts.filter(t => t.track === group.dataset.track));
    }
  }
  const resume = page.querySelector('#resume');
  if (!resume) return;
  const scope = visible(topics);
  const pending = scope.filter(t => !lessonDone(t));
  let recent;
  try {
    const last = records.getItem(resumeKey);
    recent = last;
  } catch {}
  const target = pending.find(t => t.id === recent) || pending[0] || scope[0];
  resume.href = learnURL('topic', target.id);
  resume.textContent = !pending.length ? 'Review lessons →' : recent || pending.length < scope.length
    ? 'Continue ' + target.number + ' →' : 'Start learning →';
  resume.title = target.title;
  showLessons(page.querySelector('.path-status'), scope);
  if (track === 'all') renderMeters(page.querySelector('.path-meters'), scope);
}

function chapterCard(card, section) {
  const i = chapters.indexOf(section);
  const icon = node('span', '', 'symbol');
  icon.setAttribute('aria-hidden','true');
  icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + symbols[i] + '"/></svg>';
  card.prepend(icon);
  card.append(node('div', '', 'chapter-progress'));
}

function syncProgress() {
  refreshPath();
  const solved = new Map();
  const done = id => {
    if (!solved.has(id)) solved.set(id, isSolved(id));
    return solved.get(id);
  };
  const questions = page.querySelectorAll('[data-question]');
  let count = 0;
  for (const item of questions) {
    const complete = done(item.dataset.question);
    item.classList.toggle('completed', complete);
    item.setAttribute('aria-label', item.textContent + (complete ? ', solved' : ''));
    if (complete) count++;
  }
  const counter = page.querySelector('.result-count');
  if (counter) showQuestions(counter, count, questions.length);

  for (const card of page.querySelectorAll('[data-chapter]')) {
    const chapter = chapters.find(c => c.id === card.dataset.chapter);
    const required = visible(chapter.parts);
    card.classList.toggle('completed', required.length > 0 && required.every(lessonDone));
    card.querySelector('.lesson-number').textContent = 'Chapter ' + String(chapters.indexOf(chapter) + 1).padStart(2, '0');
    renderMeters(card.querySelector('.chapter-progress'), required);
  }
  for (const block of page.querySelectorAll('[data-lesson]')) {
    const topic = topics.find(t => t.id === block.dataset.lesson);
    const complete = lessonDone(topic);
    const solvedCount = topic.learn.filter(done).length;
    const info = block.querySelector('.progress-info');
    block.classList.toggle('completed', complete);
    info.classList.toggle('completed', complete);
    const parts = [];
    if (complete) parts.push('Completed');
    if (topic.learn.length) parts.push(solvedCount + '/' + topic.learn.length + ' solved');
    info.textContent = parts.join(' · ') || 'Reading';
  }
}

window.addEventListener('pageshow', syncProgress);
window.addEventListener('storage', event => {
  if (!event.key || event.key.startsWith('python-practice:')) syncProgress();
});

function renderLearn(bank) {
  page.classList.add('learning');
  const topic = topics.find(item => item.id === params.get('topic'));
  if (topic && track !== 'all' && track !== topic.track) {
    location.replace(learnURL('topic', topic.id, 'all'));
    return;
  }
  const chapter = chapters.find(item => item.id === (topic?.chapterId || params.get('chapter')));
  if (!topic) {
    if (!chapter) {
      const list = node('div', '', 'topic-list');
      overview();
      chapters.forEach(section => {
        if (!visible(section.parts).length) return;
        const card = link(learnURL('chapter', section.id), '', 'topic-card');
        card.dataset.chapter = section.id;
        card.append(node('span', '', 'lesson-number'));
        card.append(node('h2', section.title), node('p', section.summary, 'muted'));
        chapterCard(card, section);
        list.append(card);
      });
      page.append(list);
      return;
    }

    if (!visible(chapter.parts).length) {
      location.replace(learnURL('chapter', chapter.id, 'all'));
      return;
    }
    page.append(link(learnURL(), '← All chapters', 'back-link'));
    const chapterNumber = chapters.indexOf(chapter) + 1;
    heading('Chapter ' + chapterNumber + ' · ' + chapter.title, chapter.summary);
    const meter = node('div', '', 'chapter-meter');
    meter.dataset.section = chapter.id;
    page.querySelector('.page-heading').append(meter);
    if (new Set(chapter.parts.map(t => t.track)).size > 1) page.append(trackPicker(chapter));
    for (const key of Object.keys(tracks)) {
      const sections = visible(topics).filter(t => t.chapterId === chapter.id && t.track === key);
      if (!sections.length) continue;
      const group = node('section', '', 'track-section');
      group.dataset.track = key;
      const head = node('div', '', 'group-meter');
      head.dataset.track = key;
      head.setAttribute('role', 'heading');
      head.setAttribute('aria-level', '2');
      const cards = node('div', '', 'topic-list');
      for (const section of sections) {
        const card = link(learnURL('topic', section.id), '', 'topic-card');
        card.dataset.lesson = section.id;
        const label = node('div', '', 'topic-title');
        label.append(node('h2', section.number + ' ' + section.title));
        card.append(label, node('p', section.summary, 'muted'), node('div', '', 'progress-info'));
        cards.append(card);
      }
      group.append(head, cards);
      page.append(group);
    }
    return;
  }

  page.dataset.track = topic.track;
  page.append(link(learnURL('chapter', chapter.id), '← ' + chapter.title, 'back-link'));
  page.classList.add('reading');
  try { records.setItem(resumeKey, topic.id); } catch {}
  heading(topic.title);
  const title = page.querySelector('h1');
  title.prepend(node('span', topic.number + ' ', 'lesson-id'));
  const meta = node('div', '', 'lesson-progress');
  meta.dataset.lesson = topic.id;
  meta.append(node('span', tracks[topic.track], 'track-label'), node('span', '', 'progress-info'));
  meta.append(readingSize());
  page.lastElementChild.append(meta);
  const article = node('article', '', 'lesson');
  const concepts = node('section', '', 'lesson-concepts');

  concepts.append(node('h2', topic.track === 'patterns' ? 'Pattern' : 'Concepts'));
  const reference = referenceRows(topic);
  appendLessonBlocks(concepts, [
    topic.guide ? topic.guide[0] + ' ' + topic.summary : topic.summary,
    { title: 'Quick reference', columns: ['Python', 'Meaning'], rows: reference.map(row => row.slice(0, 2)) }
  ]);
  if (topic.guide) {
    const method = node('p');
    method.append(node('strong','Approach'), ' · ', topic.guide[1]);
    concepts.append(method);
  }
  article.append(concepts);

  const examples = node('section', '', 'lesson-examples');
  examples.append(node('h2', 'Worked example'));
  const section = node('section', '', 'worked-example');
  const head = node('div', '', 'example-heading');
  head.append(node('h3', topic.fn + '(' + topic.params + ')'), node('p', topic.question, 'example-question'));
  section.append(head);
  appendLessonBlocks(section, [
    { title: 'Input', columns: ['Parameter', 'Value'], rows: topic.inputs },
    { code: topic.code },
    { title: 'Step by step', ...topic.trace },
    { title: 'Return value', columns: ['Expression', 'Result'], rows: [topic.calls[0]] },
    { title: 'More cases', columns: ['Call', 'Returns'], rows: topic.calls.slice(1), result: true }
  ]);
  examples.append(section);
  article.append(examples);
  const note = node('aside', '', 'pitfall');
  note.append(node('strong', 'Watch for'), node('span', topic.note));
  if (topic.guide) note.append(node('strong', 'Cost'), node('span', topic.guide[2]));
  article.append(note);

  highlightLesson(article);
  // The standard highlighter expects the last column to contain prose.
  const table = concepts.querySelector('table.reference');
  const exampleHeader = node('th', 'Example → Result');
  exampleHeader.scope = 'col';
  table.tHead.rows[0].append(exampleHeader);
  reference.forEach(([syntax, , sample, result], index) => {
    const row = table.tBodies[0].rows[index];
    row.cells[1].dataset.meaning = syntax;
    const cell = row.insertCell();
    if (!sample) return;
    const code = node('code', sample);
    highlightPython(code);
    const value = node('samp', result);
    value.setAttribute('aria-label', 'Result ' + result);
    cell.append(code, value);
  });
  makeExamplesEditable(examples, topic);
  page.append(article);
  const practice = node('section', '', 'lesson practice-links');
  const actions = node('div', '', 'lesson-actions');
  actions.append(node('h2', 'Lesson exercise'));
  const related = practiceItems.filter(p => p.tags.includes(topic.id));
  if (related.length) actions.append(link('?mode=practice&topic=' + topic.id, 'Related Practice (' + related.length + ') →', 'home-link'));
  practice.append(actions);
  if (topic.learn.length) {
    practice.append(exerciseList(topic.learn.map(id => bank.get(id)), { from: topic.id, ...(track === 'all' ? {} : { track }) }));
  }
  page.append(practice);
  const nav = node('nav', '', 'lesson-nav');
  const path = visible(topics);
  const next = path[path.indexOf(topic) + 1];
  nav.append(link(learnURL('chapter', chapter.id), '← ' + chapter.title));
  nav.append(next ? link(learnURL('topic', next.id), next.number + ' ' + next.title + ' →')
    : link('?mode=practice', 'Practice →'));
  page.append(nav);
}

function readingSize() {
  const group = node('div', '', 'reading-size');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Lesson text size');
  const key = 'practice:reading-size';
  const choices = [['small', 'Smaller'], ['normal', 'Default'], ['large', 'Larger']];
  function select(size) {
    page.dataset.text = size;
    for (const button of group.children) {
      button.setAttribute('aria-pressed', String(button.value === size));
    }
  }
  for (const [value, label] of choices) {
    const button = node('button', 'A');
    button.type = 'button';
    button.value = value;
    button.title = label + ' text';
    button.setAttribute('aria-label', button.title);
    button.addEventListener('click', () => {
      select(value);
      try { localStorage.setItem(key, value); } catch {}
    });
    group.append(button);
  }
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  select(choices.some(([v]) => v === saved) ? saved : 'normal');
  return group;
}


// Mark only text nodes. Preserve the exact source when a learner copies a snippet.
function appendLessonBlocks(section, blocks) {
  const concepts = !section.classList.contains('worked-example');
  const isTable = block => Array.isArray(block.columns);
  const codeIndex = blocks.findIndex(block => block.code);
  const tables = blocks.filter(block => isTable(block) && !block.source && !block.recap);
  const lastTable = tables.at(-1);
  const stage = (block, index) => {
    if (!block?.columns) return null;
    if (block.source) return 'source';
    if (block.recap) return 'concept';
    if (concepts) return block === tables[0] ? 'concept' : 'illustration';
    if (index < codeIndex) return 'source';
    return block.result || block === lastTable ? 'result' : 'step';
  };
  // Keep input tables together and give a comparison its own line.
  const groupAt = index => {
    const role = stage(blocks[index], index);
    if (role === 'source') return 'source';
    if (role === 'step' || role === 'result') return 'output';
    return null;
  };
  let group;

  for (const [index, block] of blocks.entries()) {
    if (typeof block === 'string') {
      section.append(node('p', block));
    } else if (isTable(block)) {
      const figure = lessonTable(block);
      figure.dataset.stage = stage(block, index);
      const key = groupAt(index);
      if (key && (groupAt(index - 1) === key || groupAt(index + 1) === key)) {
        if (groupAt(index - 1) !== key) {
          group = node('div', '', 'table-group');
          section.append(group);
        }
        group.append(figure);
      } else {
        section.append(figure);
      }
    } else {
      const pre = node('pre');
      pre.append(node('code', block.code));
      section.append(pre);
    }
  }
}

function lessonTable({ title, columns, rows, recap }) {
  const figure = node('figure', '', 'lesson-table');
  // Native captions do not contribute their full text width to table sizing.
  figure.style.setProperty('--caption-length', title.length);
  const wrapper = node('div', '', 'table-wrap');
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', title);
  const table = node('table');
  if (recap && columns.length >= 3) table.classList.add('comparison');
  // Explanations use proportional text. Keep data and code in the mono face.
  if (columns.length === 2 && columns[1] === 'Meaning') {
    table.classList.add('reference');
  }
  table.append(node('caption', title));
  const header = table.createTHead().insertRow();
  for (const name of columns) {
    const cell = node('th', name);
    cell.scope = 'col';
    header.append(cell);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    row.forEach((value, index) => {
      const cell = node('td', value ?? 'None');
      if (recap) cell.dataset.label = columns[index];
      tr.append(cell);
    });
  }
  wrapper.append(table);
  figure.append(wrapper);
  return figure;
}

function exerciseList(exercises, from = {}) {
  const list = node('ul', '', 'exercise-list');
  for (const exercise of exercises) {
    const row = node('li');
    const item = link(exerciseUrl(exercise.id, from), '');
    item.dataset.question = exercise.id;
    const title = node('span', exercise.title);
    if (!from.from) {
      if (exercise.important) title.append(node('span', 'Important', 'important-tag'));
      const tags = exercise.related.map(t => t.title).filter(name => name !== exercise.title);
      if (tags.length) title.append(node('small', tags.join(' · '), 'exercise-type'));
    }
    item.append(node('span', String(list.childElementCount + 1).padStart(2, '0'), 'exercise-index'), title);
    row.append(item);
    list.append(row);
  }
  return list;
}

function renderPractice(bank) {
  page.classList.add('practice-page');
  heading('Practice', 'Independent interview problems. Important marks the patterns worth repeating.');
  const filters = node('div', '', 'filters');
  const fields = [
    { label: 'Topic', options: [['all', 'All topics'], ...topics.map(topic => [topic.id, topic.number + ' ' + topic.title])] },
    { label: 'Collection', options: [['all', 'All questions'], ...Object.entries(formatLabels)] }
  ];
  const [topicsFilter, formatFilter] = fields.map(({ label, options }) => {
    const wrapper = node('label', label);
    const select = node('select');
    for (const [value, title] of options) {
      const option = node('option', title);
      option.value = value;
      select.append(option);
    }
    wrapper.append(select);
    filters.append(wrapper);
    return select;
  });
  topicsFilter.value = topics.some(topic => topic.id === params.get('topic')) ? params.get('topic') : 'all';
  formatFilter.value = Object.hasOwn(formatLabels, params.get('format')) ? params.get('format') : 'all';
  const searchLabel = node('label', 'Search');
  const search = node('input');
  search.type = 'search';
  search.placeholder = 'Search titles or topics…';
  search.value = params.get('q') || '';
  searchLabel.append(search);
  const statusLabel = node('label', 'Progress');
  const status = node('select');
  for (const [value, text] of [['all','All progress'],['todo','Unsolved'],['done','Solved']]) {
    status.add(new Option(text, value));
  }
  if (['todo','done'].includes(params.get('status'))) status.value = params.get('status');
  statusLabel.append(status);
  filters.prepend(searchLabel);
  filters.append(statusLabel);
  const count = node('p', '', 'muted result-count');
  count.setAttribute('role', 'status');
  const grid = node('div');
  page.append(filters, count, grid);
  function refresh() {
    const candidates = selection(bank, topicsFilter.value, formatFilter.value);
    const state = new URLSearchParams({ mode: 'practice', topic: topicsFilter.value, format: formatFilter.value });
    const extra = {};
    const term = search.value.trim().toLowerCase();
    if (term) extra.q = search.value;
    if (status.value !== 'all') extra.status = status.value;
    for (const [key, value] of Object.entries(extra)) state.set(key, value);
    const selected = candidates.filter(q =>
      (status.value === 'all' || (status.value === 'done') === isSolved(q.id)) &&
      (!term || matchesSearch(q, term)));
    history.replaceState(null, '', '?' + state);
    grid.replaceChildren(selected.length ? exerciseList(selected, {
      practice: topicsFilter.value, format: formatFilter.value, ...extra
    }) : node('p', 'No questions match these filters.', 'empty'));
    syncProgress();
  }
  search.addEventListener('input', refresh);
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  filters.addEventListener('change', event => {
    if (event.target !== search) refresh();
  });
  refresh();
}

function renderMock(bank) {
  page.classList.add('mock-page');
  heading('Mock Interview', 'Solve three short functions, one from each group. Each round starts with empty drafts.');
  const actions = node('div', '', 'actions');
  const start = node('button', 'Start round', 'primary');
  const message = node('p', '', 'muted');
  message.setAttribute('role', 'status');
  const round = loadMock();
  if (round?.ids.every(id => bank.has(id))) {
    const score = round.ids.filter(id => round.passed.includes(id)).length;
    if (!round.finished) {
      actions.append(link(exerciseUrl(round.ids[round.step], { mock: round.token }), 'Resume round', 'home-link'));
      start.textContent = 'Start a new round';
    }
    const result = node('section');
    result.id = 'round-result';
    result.append(node('h2', (round.finished ? 'Round complete' : 'Round in progress') + ' · ' + score + '/3 passed'));
    if (round.finished) {
      for (const id of round.ids) {
        const row = node('p', round.passed.includes(id) ? '✓ Passed · ' : 'Unsolved · ');
        row.append(link(exerciseUrl(id, {mock: round.token}), bank.get(id).title));
        result.append(row);
      }
    }
    page.append(result);
  }
  actions.append(start);
  start.addEventListener('click', () => {
    const ids = draw(round?.ids);
    try {
      const token = crypto.randomUUID();
      saveMock({ ids, token, step: 0, passed: [], drafts: {} });
      location.assign(exerciseUrl(ids[0], {mock: token}));
    } catch {
      message.textContent = 'Browser session storage is required to start a round.';
    }
  });
  const steps = node('ol', '', 'round-steps');
  for (const label of ["Strings or hash lookups","Dates or time intervals","List algorithms, parsing or numbers"]) {
    steps.append(node('li', label));
  }
  if (!round || !round.finished) page.append(steps);
  page.append(actions, message);
  page.append(node('p', 'You can skip questions and resume in this tab. Starting again replaces this round. Your practice drafts stay separate.', 'mock-note muted'));
}

async function initialize() {
  try {
    const bank = new Map((await loadBank()).map(exercise => [exercise.id, exercise]));
    const selector = { learn: './', practice: '?mode=practice', mock: '?mode=mock' }[mode] || './';
    document.querySelector('.modes a:not(.brand)[href="' + selector + '"]').setAttribute('aria-current', 'page');
    page.replaceChildren();
    if (mode === 'practice') renderPractice(bank);
    else if (mode === 'mock') renderMock(bank);
    else {
      renderLearn(bank);
      syncProgress();
    }
  } catch (error) {
    page.replaceChildren(node('p', error.message, 'error'));
  }
}

initialize();
