import { records } from './records.js?v=4';
// A solved exercise stays solved when the draft is edited or a mock round ends.
const prefix = 'python-practice:';
const memory = new Map();

function read(key) {
  if (memory.has(key)) return memory.get(key);
  try { return records.getItem(prefix + key); } catch { return null; }
}

function write(key, value) {
  try {
    records.setItem(prefix + key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
}

export function rememberSolved(id) {
  write('solved:' + id, '1');
}

export function isSolved(id) {
  if (read('solved:' + id) === '1') return true;
  try {
    // Recognize passing drafts saved by the original grader.
    if (JSON.parse(read('exercise:' + id))?.passed === true) {
      rememberSolved(id);
      return true;
    }
  } catch { /* Ignore a damaged draft. */ }
  return false;
}

export function lessonDone(topic) {
  return topic.learn.length > 0 && topic.learn.every(isSolved);
}
