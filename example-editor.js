import { records, readOnly, requestSave, keepDraft, publishable } from './records.js?v=4';
import { runPython } from './runner.js?v=1';

// The teaching trace always describes the original.
export async function makeExamplesEditable(section, topic) {
  const pre = section.querySelector('pre');
  const key = 'python-practice:example:' + topic.id;
  const create = (tag, css, text = '') => {
    const el = document.createElement(tag);
    el.className = css;
    el.textContent = text;
    return el;
  };
  const wrap = create('div', 'code-pane example-py');
  const tools = create('div', 'template-row');
  const label = create('strong', '', 'Python');
  const status = create('span', 'py-save-state');
  label.append(status);
  const reset = create('button', '', 'Reset');
  const copy = create('button', '', 'Copy');
  const run = create('button', '', 'Run');
  const save = create('button', 'check-py', 'Save');
  save.title = 'Check all examples and save to your account';
  reset.title = 'Restore the original example';
  run.title = 'Check all examples (Ctrl or ⌘ + Enter)';
  tools.append(label, reset, copy, run, save);
  const feedback = create('div', 'py-feedback');
  feedback.setAttribute('role', 'status');
  const field = create('textarea', '');
  field.spellcheck = false;
  field.wrap = 'off';
  field.setAttribute('aria-label', 'Edit example Python');
  let published = topic.code, saved = topic.code;
  try {
    const record = JSON.parse(records.getItem(key));
    if (record?.original === topic.code && typeof record.code === 'string') saved = record.code;
  } catch {}
  field.value = saved;
  keepDraft(key, field, topic.code);
  let view;
  function message(text, error = false) {
    feedback.textContent = text;
    feedback.dataset.state = error ? 'error' : '';
  }
  function refresh() {
    if (!view) field.rows = field.value.split('\n').length + 1;
    const dirty = field.value !== saved;
    status.textContent = dirty ? 'Edited' : saved !== published ? 'Saved' : '';
    status.classList.toggle('saved', !dirty);
    reset.disabled = field.value === published && saved === published;
    message('');
  }
  field.oninput = refresh;
  field.onkeydown = e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      run.click();
    }
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      copy.textContent = 'Copied';
      setTimeout(() => copy.textContent = 'Copy', 1400);
    } catch { message('Select the code and copy it with Ctrl or ⌘ + C.', true); }
  };
  function showPublished() {
    saved = published;
    if (view) view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: saved } });
    else field.value = saved;
    field.dispatchEvent(new Event('input'));
  }
  async function validate(code) {
    if (run.disabled) throw Error('Wait for the current run to finish.');
    const result = await runPython({fn:topic.fn, code, tests:topic.tests}, () => {});
    if (result.error) throw Error(result.error);
    const index = result.results.findIndex(test => !test.passed);
    if (index !== -1) throw Error('Check the result for ' + topic.calls[index][0] + '.');
  }
  wrap.append(tools, feedback, field);
  publishable(wrap, key, topic.code, field, validate, source => {
    const pristine = saved === published && field.value === saved;
    published = source;
    if (pristine) showPublished();
    else refresh();
  });
  reset.onclick = () => {
    if (readOnly && saved !== published) return requestSave();
    try { records.removeItem(key); } catch { return message('Cannot reset saved code.', true); }
    showPublished();
  };
  async function check(persist) {
    if (persist && readOnly) return requestSave();
    const code = field.value;
    if (!code.trim()) return message('Enter a function first.', true);
    run.disabled = save.disabled = true;
    try {
      const result = await runPython({ fn: topic.fn, code, tests: topic.tests }, text => message(text));
      if (field.value !== code) return message('Code changed. Run again to check your edits.');
      if (result.error) return message(result.error, true);
      const idx = result.results.findIndex(test => !test.passed);
      if (idx !== -1) {
        const test = result.results[idx];
        return message(topic.calls[idx][0] + '\n' + (test.error || 'Expected ' + test.expected + ' · Got ' + test.actual), true);
      }
      if (persist) {
        try {
          if (code === published) records.removeItem(key);
          else records.setItem(key, JSON.stringify({original: topic.code, code}));
        }
        catch { return message('Checks passed. Browser storage is unavailable.', true); }
        saved = code;
        refresh();
        status.textContent = 'Saved';
      } else {
        message(result.results.length + ' cases passed\n' +
          result.results.map((r,i) => topic.calls[i][0] + ' → ' + r.actual).join('\n') +
          (result.stdout ? '\n' + result.stdout : ''));
      }
    } catch (err) { message(err.message, true); }
    finally { run.disabled = save.disabled = false; }
  }
  run.onclick = () => check(false);
  save.onclick = () => check(true);
  pre.replaceWith(wrap);
  refresh();
  try {
    const { mount } = await import('./editor/python-editor.js?v=2');
    view = mount(field, create('span',''), () => run.click());
  } catch { /* Keep the native textarea when the editor bundle is unavailable. */ }
}
