import { topics, practice } from './lessons.js?v=4';

export const formatLabels = { important: 'Important', core: 'Standard library', numpy: 'NumPy options' };
const numpyTags = new Set(['business', 'masks']);
export async function loadBank() {
  const response = await fetch('./exercises.json?v=4');
  if (!response.ok) throw new Error('Could not load the exercises. Refresh to try again.');
  const questions = await response.json();
  const metadata = new Map(practice.map(item => [item.id, item]));
  return questions.map(q => {
    const entry = metadata.get(q.id);
    if (!entry) return q;
    const related = entry.tags.map(tag => topics.find(t => t.id === tag));
    return { ...q, ...entry, related, numpy: entry.tags.some(tag => numpyTags.has(tag)) };
  });
}
export function exerciseUrl(id, context = {}) {
  return 'exercise.html?' + new URLSearchParams({id, ...context});
}
export function selection(bank, topic, format) {
  return practice.map(p => bank.get(p.id)).filter(q =>
    (topic === 'all' || q.tags.includes(topic)) &&
    (format !== 'important' || q.important) &&
    (format !== 'numpy' || q.numpy) &&
    (format !== 'core' || !q.numpy));
}
export function matchesSearch(q, text) {
  const fields = [q.title, q.fn, ...q.related.map(t => t.title)];
  return fields.join(' ').toLowerCase().includes(text.trim().toLowerCase());
}

// The first tag identifies the primary skill. Pools are disjoint.
const poolByChapter = {basics:0, strings:0, maps:0, calendar:1, time:1, arrays:2, parsing:2, numeric:2};
const pools = [[], [], []];
for (const item of practice) {
  const chapter = topics.find(t => t.id === item.tags[0]).chapterId;
  pools[poolByChapter[chapter]].push(item.id);
}
export function draw(previous = []) {
  return pools.map(pool => {
    const available = pool.filter(id => !previous.includes(id));
    return available[Math.floor(Math.random() * available.length)];
  });
}
const mockKey = 'python-practice:live-mock';
export function loadMock() {
  try {
    const round = JSON.parse(sessionStorage.getItem(mockKey));
    return round?.ids?.length === pools.length && round.ids.every((id,i) => pools[i].includes(id)) ? round : null;
  } catch { return null; }
}
export function saveMock(round) {
  sessionStorage.setItem(mockKey, JSON.stringify(round));
}
