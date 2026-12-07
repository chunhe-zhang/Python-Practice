const loading = document.querySelector('#loading');
const editor = document.querySelector('#answer');
const resultStatus = document.querySelector('#result-status');
const detail = document.querySelector('#result-detail');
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
    const progress = JSON.parse(localStorage.getItem(progressKey(id)));
    if (typeof progress?.code === 'string') return progress;
  } catch {
    // Practice still works without local browser storage.
  }
  return null;
}

function saveProgress(id, passed = false) {
  try {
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

function exerciseHref(exercise) {
  return '?id=' + encodeURIComponent(exercise.id);
}

function showDirectory(exercises) {
  const directory = document.querySelector('#exercise-list');
  const groups = new Map();
  let completed = 0;

  for (const exercise of exercises) {
    if (!groups.has(exercise.category)) {
      const section = makeElement('section', undefined, 'group');
      const list = makeElement('ol');
      section.append(makeElement('h2', exercise.category), list);
      directory.append(section);
      groups.set(exercise.category, list);
    }

    const item = makeElement('li');
    const link = makeElement('a', exercise.title, 'exercise-link');
    link.href = exerciseHref(exercise);
    if (getProgress(exercise.id)?.passed) {
      completed++;
      link.append(makeElement('span', 'Passed', 'passed'));
    }
    item.append(link);
    groups.get(exercise.category).append(item);
  }

  document.querySelector('#completion').textContent = completed + ' / ' + exercises.length + ' completed';
  document.querySelector('#directory').hidden = false;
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

function setStatus(message, state = '') {
  resultStatus.textContent = message;
  resultStatus.className = 'muted ' + state;
}

function showDetail(label, value) {
  detail.append(makeElement('p', label, 'result-label'), makeElement('pre', value));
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
      worker ??= new Worker('./python-worker.js', { type: 'module' });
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

    const [example] = response.results;
    const count = response.results.filter(result => result.passed).length;
    if (checking && count === tests.length && editor.value === code) {
      saveProgress(exercise.id, true);
      setStatus('Passed all ' + tests.length + ' test cases.', 'passed');
    } else if (checking && count === tests.length) {
      setStatus('The submitted code passed. Submit your latest edits to check them.');
    } else if (checking) {
      const failed = response.results.findIndex(result => !result.passed);
      setStatus('Passed ' + count + ' of ' + tests.length + ' cases. Case ' + (failed + 1) + ' failed.', 'error');
    } else {
      setStatus(example.passed ? 'Example passed.' : 'Example did not pass.', example.passed ? 'passed' : 'error');
    }

    if (example.error) {
      showDetail('Python error', example.error);
    } else if (example.actual !== undefined) {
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

function showExercise(exercise, next) {
  document.title = exercise.title + ' | Python Practice';
  document.querySelector('#category').textContent = exercise.category;
  document.querySelector('#question-title').textContent = exercise.title;
  document.querySelector('#question').textContent = exercise.prompt;
  const example = exercise.tests[0];
  document.querySelector('#example').textContent =
    exercise.fn + '(' + example.args.map(pythonLiteral).join(', ') + ')\n' + pythonLiteral(example.expected);

  const progress = getProgress(exercise.id);
  editor.value = progress?.code ?? ('def ' + exercise.fn + '(' + exercise.params + '):\n    pass\n');
  if (progress) saveStatus.textContent = 'Saved in this browser';
  if (progress?.passed) setStatus('Passed all ' + exercise.tests.length + ' test cases.', 'passed');

  if (next) {
    const nextLink = document.querySelector('#next-exercise');
    nextLink.href = exerciseHref(next);
    nextLink.hidden = false;
  }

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
  document.querySelector('#exercise-nav').hidden = false;
  document.querySelector('#exercise').hidden = false;
}

async function initialize() {
  try {
    const response = await fetch('./exercises.json');
    if (!response.ok) throw new Error('The exercise list could not load. Refresh the page to try again.');
    const exercises = await response.json();
    const id = new URLSearchParams(location.search).get('id');
    if (id) {
      const index = exercises.findIndex(exercise => exercise.id === id);
      if (index === -1) throw new Error('Exercise not found. Choose an exercise from the home page.');
      showExercise(exercises[index], exercises[index + 1]);
    } else {
      showDirectory(exercises);
    }
    loading.hidden = true;
  } catch (error) {
    document.querySelector('#exercise-nav').hidden = false;
    loading.textContent = error.message;
  }
}

initialize();
