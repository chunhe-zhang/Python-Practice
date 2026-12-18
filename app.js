import { highlightPython } from './highlights.js?v=2';
import { loadBank, loadMock, saveMock, selection, exerciseUrl } from './bank.js?v=3';
import { topics } from './lessons.js?v=3';
import { isSolved, rememberSolved } from './progress.js';

const params = new URLSearchParams(location.search);
const label = document.querySelector('#question-index');
let mock;
function currentRound() {
  return !!mock && mock.token === params.get('mock') && mock.token === loadMock()?.token;
}

const loading = document.querySelector('#loading');
const editor = document.querySelector('#answer');
const resultStatus = document.querySelector('#status');
const detail = document.querySelector('#result');
const saveStatus = document.querySelector('#save-status');
const runButton = document.querySelector('#run');
const submitButton = document.querySelector('#submit');

let worker;
let workerReady = false;

function progressKey(id) {
  return 'python-practice:exercise:' + id;
}

function getProgress(id) {
  try {
    const progress = mock ? mock.drafts[id] : JSON.parse(localStorage.getItem(progressKey(id)));
    if (typeof progress?.code === 'string') return progress;
  } catch {
    // Practice still works without local browser storage.
  }
  return null;
}

function saveProgress(id, passed = false) {
  if (passed) {
    rememberSolved(id);
    label.classList.add('completed');
  }
  try {
    if (mock) {
      if (!currentRound()) throw new Error('Round expired');
      mock.drafts[id] = {code: editor.value, passed};
      if (passed && !mock.passed.includes(id)) mock.passed.push(id);
      saveMock(mock);
      saveStatus.textContent = 'Saved in this round';
      return;
    }
    localStorage.setItem(progressKey(id), JSON.stringify({ code: editor.value, passed }));
    saveStatus.textContent = 'Saved in this browser';
  } catch {
    saveStatus.textContent = 'Browser storage unavailable';
  }
}

function makeElement(tag, content, className) {
  const el = document.createElement(tag);
  if (content !== undefined) el.textContent = content;
  if (className) el.className = className;
  return el;
}

function pythonLiteral(value) {
  if (value === null) return 'None';
  if (Array.isArray(value)) return '[' + value.map(pythonLiteral).join(', ') + ']';
  if (typeof value === 'object') {
    const pairs = Object.entries(value).map(([key, item]) => pythonLiteral(key) + ': ' + pythonLiteral(item));
    return '{' + pairs.join(', ') + '}';
  }
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  return JSON.stringify(value);
}

function callText(exercise, test) {
  const args = test.args.map((arg, i) => i === test.streamArg
    ? 'iter(' + pythonLiteral(arg) + ')' : pythonLiteral(arg));
  return exercise.fn + '(' + args.join(', ') + ')';
}

function setStatus(message, state = '') {
  resultStatus.textContent = message;
  resultStatus.className = 'muted ' + state;
}

function showDetail(label, value) {
  const output = makeElement('pre', value);
  if (label !== 'Python error') highlightPython(output);
  detail.append(makeElement('p', label, 'result-label'), output);
}

function runPython(payload) {
  return new Promise((resolve, reject) => {
    let timeout;
    function stop(message) {
      clearTimeout(timeout);
      worker?.terminate();
      worker = undefined;
      workerReady = false;
      reject(new Error(message));
    }

    try {
      worker ??= new Worker('./python-worker.js?v=3', { type: 'module' });
    } catch {
      stop('Your browser could not start Python.');
      return;
    }

    const runTimeout = () => stop('Your code took too long. Check for a loop that never ends.');
    timeout = workerReady
      ? setTimeout(runTimeout, 5000)
      : setTimeout(() => stop('Python took too long to load. Check your connection and try again.'), 45000);

    worker.onerror = () => stop('Python could not start. Check your connection and try again.');
    worker.onmessage = ({ data }) => {
      clearTimeout(timeout);
      if (data.ready) {
        workerReady = true;
        timeout = setTimeout(runTimeout, 5000);
        return;
      }

      if (data.fatal) stop(data.fatal);
      else resolve(data);
    };
    worker.postMessage(payload);
  });
}

async function evaluateAnswer(exercise, checking) {
  const code = editor.value;
  detail.replaceChildren();
  if (!code.trim()) {
    setStatus('Write your function first.', 'error');
    editor.focus();
    return;
  }

  runButton.disabled = submitButton.disabled = true;
  setStatus(workerReady ? 'Running Python…' : 'Starting Python…');

  try {
    const tests = checking ? exercise.tests : exercise.tests.slice(0, 1);
    const response = await runPython({ fn: exercise.fn, code, tests });
    if (response.error) {
      setStatus(response.error, 'error');
      return;
    }

    const failed = response.results.findIndex(result => !result.passed);
    const example = response.results[Math.max(failed, 0)];
    const count = response.results.filter(result => result.passed).length;
    if (checking && count === tests.length && editor.value === code) {
      saveProgress(exercise.id, true);
      setStatus('Passed all test cases.', 'passed');
    } else if (checking && count === tests.length) {
      setStatus('The submitted code passed. Submit your latest edits to check them.');
    } else if (checking) {
      showDetail('Input', callText(exercise, tests[failed]));
      setStatus('Passed ' + count + ' of ' + tests.length + ' cases. Case ' + (failed + 1) + ' failed.', 'error');
    } else {
      setStatus(example.passed ? 'Example passed.' : 'Example did not pass.', example.passed ? 'passed' : 'error');
    }

    if (example.error) {
      showDetail('Python error', example.error);
    } else if ((!checking || failed >= 0) && example.actual !== undefined) {
      showDetail('Expected', example.expected);
      showDetail('Your return value', example.actual);
    }
    if (response.stdout) showDetail('Printed output', response.stdout);
  } catch (error) {
    setStatus(error.message, 'error');
  } finally {
    runButton.disabled = submitButton.disabled = false;
  }
}

function showExercise(exercise, topic) {
  document.title = exercise.title + ' | Python Practice';
  label.textContent = mock ? 'Mock Interview' : topic ? 'Learn · Exercise' : 'Practice';
  label.classList.toggle('completed', mock ? mock.passed.includes(exercise.id) : isSolved(exercise.id));
  document.querySelector('#question-title').textContent = exercise.title;
  document.querySelector('#question').textContent = exercise.prompt;
  const example = exercise.tests[0];
  document.querySelector('#example').textContent =
    callText(exercise, example);
  document.querySelector('#expected').textContent = pythonLiteral(example.expected);
  highlightPython(document.querySelector('#example'));
  highlightPython(document.querySelector('#expected'));

  const progress = getProgress(exercise.id);
  editor.value = progress?.code ?? ('def ' + exercise.fn + '(' + exercise.params + '):\n    pass\n');
  if (progress) saveStatus.textContent = mock ? 'Saved in this round' : 'Saved in this browser';
  if (progress?.passed) setStatus('Passed all test cases.', 'passed');

  editor.addEventListener('input', () => {
    saveProgress(exercise.id);
    if (!runButton.disabled) {
      detail.replaceChildren();
      setStatus('Run checks the example. Submit checks all test cases.');
    }
  });

  editor.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      if (!runButton.disabled) runButton.click();
      return;
    }
    const before = editor.value.slice(0, editor.selectionStart).split('\n').at(-1);
    const indent = before.match(/^[ \t]*/)[0] + (before.trimEnd().endsWith(':') ? '    ' : '');
    if (indent) {
      event.preventDefault();
      editor.setRangeText('\n' + indent, editor.selectionStart, editor.selectionEnd, 'end');
      editor.dispatchEvent(new Event('input'));
    }
  });

  runButton.addEventListener('click', () => evaluateAnswer(exercise, false));
  submitButton.addEventListener('click', () => evaluateAnswer(exercise, true));
  document.querySelector('#exercise').hidden = false;
}

function setupNavigation(exercise, bank, topic) {
  const back = document.querySelector('#exercise-back');
  const next = document.querySelector('#next-exercise');
  const id = exercise.id;
  if (mock) {
    const step = mock.ids.indexOf(id);
    back.textContent = '← Mock Interview';
    back.href = './?mode=mock';
    const nav = document.querySelector('#mock-navigation');
    nav.hidden = false;
    nav.append(makeElement('span', 'Question ' + (step + 1) + ' of ' + mock.ids.length, 'muted'));
    if (!mock.finished) {
      mock.step = step;
      saveMock(mock);
      const forward = makeElement('button', step === mock.ids.length - 1 ? 'Finish round' : 'Next question →');
      forward.onclick = () => {
        if (!currentRound()) return location.replace(back.href);
        if (step === mock.ids.length - 1) {
          mock.finished = true;
          saveMock(mock);
          location.assign(back.href);
        } else {
          mock.step++;
          saveMock(mock);
          location.assign(exerciseUrl(mock.ids[mock.step], {mock: mock.token}));
        }
      };
      nav.append(forward);
    }
    return;
  }
  const practice = params.get('practice') || 'all';
  const format = params.get('format') || 'all';
  const extra = Object.fromEntries(['q','status'].filter(k => params.has(k)).map(k => [k,params.get(k)]));
  const context = topic ? {from: topic.id} : {practice, format, ...extra};
  back.href = topic ? './?topic=' + topic.id : './?' + new URLSearchParams({mode:'practice',topic:practice,format,...extra});
  back.textContent = topic ? '← ' + topic.number + ' ' + topic.title : '← Practice';
  const ids = topic ? topic.learn : selection(bank, practice, format).filter(q => q.id === id ||
    ((!extra.status || isSolved(q.id) === (extra.status === 'done')) &&
      (!extra.q || (q.title + ' ' + q.id).toLowerCase().includes(extra.q.trim().toLowerCase())))).map(q => q.id);
  const index = ids.indexOf(id);
  if (index >= 0 && index + 1 < ids.length) {
    next.href = exerciseUrl(ids[index + 1], context);
    next.hidden = false;
  } else if (topic) {
    next.href = back.href;
    next.textContent = 'Return to lesson →';
    next.hidden = false;
  }
}

function setupEditor() {
  const panel = document.querySelector('.panel');
  const expand = document.querySelector('#maximize');
  let view;
  function toggle() {
    const active = panel.classList.toggle('expanded');
    expand.title = active ? 'Restore editor' : 'Expand editor';
    expand.setAttribute('aria-label', expand.title);
    expand.setAttribute('aria-pressed', String(active));
    view?.requestMeasure();
    (view || editor).focus();
  }
  expand.addEventListener('click', toggle);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && panel.classList.contains('expanded')) toggle();
  });
  import('./editor/python-editor.js?v=2').then(({mount}) => {
    view = mount(editor, document.querySelector('#cursor-position'), () => runButton.click());
    document.querySelector('#editor-meta').hidden = false;
  }).catch(() => { /* The native editor remains fully usable. */ });
}

async function initialize() {
  try {
    const bank = new Map((await loadBank()).map(q => [q.id,q]));
    const id = params.get('id');
    const exercise = bank.get(id);
    if (!exercise) throw new Error('Exercise not found. Choose another question from Practice.');
    if (params.has('mock')) {
      mock = loadMock();
      if (!currentRound() || !mock.ids.includes(id)) {
        location.replace('./?mode=mock');
        return;
      }
      window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
    }
    const topic = topics.find(t => t.id === params.get('from') && t.learn.includes(id));
    setupNavigation(exercise, bank, topic);
    showExercise(exercise, topic);
    setupEditor();
    loading.hidden = true;
  } catch (error) {
    loading.textContent = error.message;
  }
}

initialize();
