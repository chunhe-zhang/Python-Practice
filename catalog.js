import { highlightLesson, syntaxText } from './highlights.js?v=2';
import { isSolved, lessonDone, setLessonDone } from './progress.js';
import { chapters, topics } from './lessons.js?v=3';
import { formatLabels, exerciseUrl, loadBank, selection, matches, sources, draw, loadMock, saveMock } from './bank.js?v=3';

const params = new URLSearchParams(location.search);
if (params.has('id')) location.replace('./exercise.html' + location.search);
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
  document.title = title + ' | Python Practice';
  block.append(node('h1', title));
  if (description) block.append(node('p', description, 'muted'));
  page.append(block);
}

function topicLabel(topic) {
  return node('span', topic.priority, 'priority ' + topic.priority.toLowerCase());
}


const symbols = ["M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18","M8 4H5v6l-2 2 2 2v6h3 M16 4h3v6l2 2-2 2v6h-3 M10 10h.1 M14 14h.1","M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8m-8 4h5","M4 5h16v16H4z M4 10h16 M8 3v4m8-4v4 M8 14h2m4 0h2m-8 3h2","M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-6","M2 7q5-4 10 0t10 0M2 12q5-4 10 0t10 0M2 17q5-4 10 0t10 0"];
const resumeKey = 'python-practice:last-topic';

function overview() {
  page.classList.add('overview');
  const lead = page.querySelector('.page-heading');
  const track = node('div', '', 'path-info');
  const resume = link('./', '', 'cta');
  resume.id = 'resume';
  track.append(resume, node('span', '', 'path-status'));
  lead.append(track);
  const line = node('div', '', 'section-line');
  line.append(node('h2', 'Chapters'), node('span', chapters.length + ' chapters  /  ' + topics.length + ' lessons'));
  page.append(line);
}

function refreshPath() {
  const resume = page.querySelector('#resume');
  if (!resume) return;
  let recent;
  try { recent = topics.find(t => t.id === localStorage.getItem(resumeKey)); } catch {}
  const pending = topics.filter(t => !lessonDone(t));
  const target = recent && !lessonDone(recent) ? recent : pending[0] || topics[0];
  resume.href = '?topic=' + target.id;
  resume.textContent = !pending.length ? 'Review lessons →' : recent || pending.length < topics.length
    ? 'Continue ' + target.number + ' →' : 'Start learning →';
  resume.title = target.title;
  page.querySelector('.path-status').textContent = (topics.length - pending.length) + ' of ' + topics.length + ' lessons completed';
}

function chapterCard(card, section) {
  const i = chapters.indexOf(section);
  const icon = node('span', '', 'symbol');
  icon.setAttribute('aria-hidden','true');
  icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + symbols[i] + '"/></svg>';
  const progress = node('progress');
  progress.max = section.parts.length;
  progress.setAttribute('aria-label', section.title + ' progress');
  const footer = node('div', '', 'chapter-progress');
  footer.append(progress, node('span', '', 'ratio'));
  card.prepend(icon);
  card.append(footer);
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
  if (counter) counter.textContent = questions.length + (questions.length === 1 ? ' question' : ' questions') + ' · ' + count + ' solved';

  for (const card of page.querySelectorAll('[data-chapter]')) {
    const chapter = chapters.find(c => c.id === card.dataset.chapter);
    const finished = chapter.parts.filter(lessonDone).length;
    card.classList.toggle('completed', finished === chapter.parts.length);
    card.querySelector('.lesson-number').textContent = 'Chapter ' + String(chapters.indexOf(chapter) + 1).padStart(2, '0');
    card.querySelector('progress').value = finished;
    card.querySelector('.ratio').textContent = finished + ' / ' + chapter.parts.length;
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
    const toggle = page.querySelector('#mark-lesson');
    if (toggle) {
      toggle.textContent = complete ? '✓ Completed' : 'Mark as complete';
      toggle.setAttribute('aria-pressed', String(complete));
      toggle.title = complete ? 'Mark this lesson as incomplete' : 'Mark this lesson as complete';
    }
  }
}

window.addEventListener('pageshow', syncProgress);
window.addEventListener('storage', event => {
  if (!event.key || event.key.startsWith('python-practice:')) syncProgress();
});

function renderLearn(bank) {
  page.classList.add('learning');
  const topic = topics.find(item => item.id === params.get('topic'));
  const chapter = chapters.find(item => item.id === (topic?.chapterId || params.get('chapter')));
  if (!topic) {
    const list = node('div', '', 'topic-list');
    if (!chapter) {
      heading('Python for data interviews', 'Work through Python examples, then write and test your own functions.');
      overview();
      const legend = node('div', '', 'priority-guide');
      for (const [priority, text] of [['Essential', 'Core interview skills'], ['Standard', 'Common extensions'], ['Optional', 'Specialized topics']]) {
        const item = node('span', '', 'muted');
        item.append(topicLabel({ priority }), ' ' + text);
        legend.append(item);
      }
      page.append(legend);
      chapters.forEach(section => {
        const card = link('?chapter=' + section.id, '', 'topic-card');
        card.dataset.chapter = section.id;
        card.append(node('span', '', 'lesson-number'));
        card.append(node('h2', section.title), node('p', section.summary, 'muted'));
        syntaxText(card.querySelector('p'), /\b(?:missing readings|compare schemas|merge counts|rank records|JSON|CSV|daily partitions|timestamps|match records|detect differences|sorted feeds|time windows)\b/gi, () => 'term');
        chapterCard(card, section);
        list.append(card);
      });
      page.append(list, legend);
      return;
    }
    page.append(link('./', '← All chapters', 'back-link'));
    const chapterNumber = chapters.indexOf(chapter) + 1;
    heading('Chapter ' + chapterNumber + ' · ' + chapter.title, chapter.summary);
    for (const section of topics.filter(item => item.chapterId === chapter.id)) {
      const card = link('?topic=' + section.id, '', 'topic-card');
      const label = node('div', '', 'topic-title');
      label.append(node('h2', section.number + ' ' + section.title), topicLabel(section));
      card.dataset.lesson = section.id;
      card.append(label, node('p', section.summary, 'muted'), node('div', '', 'progress-info'));
      list.append(card);
    }
    page.append(list);
    return;
  }

  page.append(link('?chapter=' + chapter.id, '← ' + chapter.title, 'back-link'));
  page.classList.add('reading');
  try { localStorage.setItem(resumeKey, topic.id); } catch {}
  heading(topic.title);
  const title = page.querySelector('h1');
  title.prepend(node('span', topic.number + ' ', 'lesson-id'));
  const meta = node('div', '', 'lesson-progress');
  meta.dataset.lesson = topic.id;
  meta.append(topicLabel(topic), node('span', '', 'progress-info'));
  meta.append(readingSize());
  page.lastElementChild.append(meta);
  const article = node('article', '', 'lesson');
  const concepts = node('section', '', 'lesson-concepts');
  concepts.append(node('h2', 'Concepts'));
  appendLessonBlocks(concepts, topic.concepts);
  article.append(concepts);

  const examples = node('section', '', 'lesson-examples');
  examples.append(node('h2', 'Worked example'));
  for (const example of topic.examples) {
    const section = node('section', '', 'worked-example');
    const heading = node('div', '', 'example-heading');
    heading.append(node('p', example.question, 'example-question'));
    section.append(heading);
    appendLessonBlocks(section, example.blocks);
    examples.append(section);
  }
  article.append(examples);
  highlightLesson(article);
  page.append(article);
  const practice = node('section', '', 'lesson practice-links');
  const actions = node('div', '', 'lesson-actions');
  const toggle = node('button');
  toggle.id = 'mark-lesson';
  toggle.type = 'button';
  toggle.addEventListener('click', () => {
    setLessonDone(topic, !lessonDone(topic));
    syncProgress();
  });
  actions.append(node('h2', 'Practice this topic'), toggle);
  practice.append(actions);

  if (topic.learn.length) {
    practice.append(exerciseList(topic.learn.map(id => bank.get(id)), { from: topic.id }));
  }
  page.append(practice);
  colorLessonColumns(page);
  const nav = node('nav', '', 'lesson-nav');
  const next = topics[topics.indexOf(topic) + 1];
  nav.append(link('?chapter=' + chapter.id, '← ' + chapter.title));
  nav.append(next ? link('?topic=' + next.id, next.number + ' ' + next.title + ' →')
    : link('?mode=practice&format=mixed', 'Mixed practice →'));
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
  const codeIndex = blocks.findIndex(block => block.sql || block.code);
  const tables = blocks.filter(isTable);
  const lastTable = tables[tables.length - 1];
  const inputs = blocks.slice(0, Math.max(codeIndex, 0)).filter(isTable);
  let sources;

  for (const [index, block] of blocks.entries()) {
    if (typeof block === 'string') {
      section.append(node('p', block));
    } else if (isTable(block)) {
      const figure = lessonTable(block);
      if (concepts) {
        figure.dataset.stage = block === tables[0] ? 'concept' : 'illustration';
      } else if (index < codeIndex) {
        figure.dataset.stage = 'source';
        // Only put consecutive inputs side by side. Keep wide schemas full width.
        if (inputs.length > 1 && inputs.length === codeIndex) {
          if (!sources) {
            sources = node('div', '', 'source-tables');
            section.append(sources);
          }
          if (block.columns.length > 3) sources.classList.add('stacked');
          sources.append(figure);
          continue;
        }
      } else {
        figure.dataset.stage = block === lastTable ? 'result' : 'step';
      }
      section.append(figure);
    } else {
      const pre = node('pre');
      pre.append(node('code', block.sql || block.code));
      section.append(pre);
    }
  }
}

// Match repeated field names across a lesson, keeping siblings distinct.
function colorLessonColumns(page) {
  const colors = ['sky', 'violet', 'apricot', 'mint', 'rose', 'gold', 'aqua'];
  const preferred = {
    concept: ['violet', 'apricot', 'aqua'],
    illustration: ['sky', 'rose', 'mint'],
    source: ['sky', 'violet', 'apricot'],
    step: ['sky', 'apricot', 'gold'],
    result: ['violet', 'gold', 'mint']
  };
  const tables = [...page.querySelectorAll('.lesson-table table')].map(table => ({
    table, names: [...table.tHead.rows[0].cells].map(cell => cell.textContent.trim().toLowerCase())
  }));
  // Two inputs can later appear together in the same joined result.
  const fields = new Map();
  for (const {table, names} of tables) {
    const stage = table.closest('figure').dataset.stage;
    const pair = table.closest('.source-tables');
    const tones = names.map((name, i) => {
      if (fields.has(name)) return fields.get(name);
      const peers = tables.filter(t => t.names.includes(name) || (pair && pair.contains(t.table)));
      const taken = new Set(peers.flatMap(t => t.names.map(n => fields.get(n))));
      const first = stage === 'result' && i === names.length - 1 ? 'mint' : preferred[stage]?.[i];
      const tone = [first, ...colors].find(color => color && !taken.has(color)) || colors[i % colors.length];
      fields.set(name, tone);
      return tone;
    });
    for (const row of table.rows) {
      for (const cell of row.cells) {
        cell.dataset.tone = tones[cell.cellIndex];
        if (cell.tagName !== 'TD') continue;
        const value = cell.textContent.trim().toLowerCase();
        if (['true', 'false', 'null', 'none', 'unknown'].includes(value)) cell.dataset.literal = value;
      }
    }
  }
}

function lessonTable({ title, columns, rows }) {
  const figure = node('figure', '', 'lesson-table');
  const wrapper = node('div', '', 'table-wrap');
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', title);
  const table = node('table');
  // Explanations use proportional text. Keep data and code in the mono face.
  if (columns.length === 2 && /^(Meaning|Use|How to read it|What .*|Outcome|Rule|Effect|Why it matters|Interpretation|Action|Evidence|Purpose|Question|Included rows|Qualifying offset in days)$/.test(columns[1])) {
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
    for (const value of row) tr.append(node('td', value ?? 'NULL'));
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
      const labels = [];
      if (matches(exercise, 'interview')) labels.push('Interview adaptation');
      if (matches(exercise, 'mixed')) labels.push('Independent practice');
      title.append(node('small', labels.join(' · ') || 'Lesson exercise', 'exercise-type'));
    }
    item.append(node('span', String(list.childElementCount + 1).padStart(2, '0'), 'exercise-index'), title);
    row.append(item);
    list.append(row);
  }
  return list;
}

function renderPractice(bank) {
  heading('Practice', 'Find questions by topic or work through the full bank.');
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
  search.placeholder = 'Find a question…';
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
      (!term || (q.title + ' ' + q.id).toLowerCase().includes(term)));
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
  const credits = node('details', '', 'sources');
  credits.append(node('summary', 'Interview sources'));
  credits.append(node('p', 'Adapted from public candidate reports. Scenarios, rules and tests are original to this site. These are unofficial accounts and may include solutions.'));
  for (const source of sources) {
    const row = node('p');
    const anchor = link(source.url, source.label);
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    row.append(anchor, ' · ' + source.ids.map(id => bank.get(id).title).join(', '));
    credits.append(row);
  }
  page.append(credits);
}

function renderMock(bank) {
  page.classList.add('mock-page');
  heading('Mock Interview', 'Three random Python questions. Start with an interview adaptation, then transform data and solve a pipeline problem.');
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
  for (const label of ["Interview adaptation","Data transformation","Pipeline problem"]) {
    steps.append(node('li', label));
  }
  if (!round || !round.finished) page.append(steps);
  page.append(actions, message);
  page.append(node('p', 'Each round starts with fresh code. You can skip questions and resume in this tab. Starting again replaces this round. Your practice drafts stay separate.', 'mock-note muted'));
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
