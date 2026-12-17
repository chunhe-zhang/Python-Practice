import { topics } from './lessons.js';

const reports = [
  ['Facebook · Menlo Park', '1045835/facebook-data-engineer-menlo-park-jan-2021/', ['forward-fill','nth-volume','schema-drift']],
  ['Facebook · Data engineer phone screen', '281149/facebook-data-engineer/', ['mean-word-length','valid-ipv4','follower-counts']],
  ['Meta · Data engineer phone screen', '1832158/meta-data-engineer-phone-interview/', ['max-jobs']],
  ['Meta · Dublin', '2071096/Meta-or-Dublin-or-Data-Engineer-%28Reject%29/', ['csv-column']],
  ['Google · Cloud data engineer', '1667457/', ['top-tables']]
];
export const sources = reports.map(([label, path, ids]) => ({
  label, url: 'https://leetcode.com/discuss/post/' + path, ids
}));
export const formatLabels = { interview: 'Interview adaptations', mixed: 'Mixed skills', drills: 'Lesson exercises' };
const drills = new Set(topics.flatMap(t => t.learn));
export function matches(q, format) {
  if (format === 'interview') return sources.some(report => report.ids.includes(q.id));
  if (format === 'mixed') return !drills.has(q.id) || [
    'latest-active', 'missing-daily-partitions', 'sundays-and-month-ends',
    'enrich-orders', 'event-ids', 'follower-counts'
  ].includes(q.id);
  if (format === 'drills') return drills.has(q.id);
  return true;
}
export async function loadBank() {
  const response = await fetch('./exercises.json?v=2');
  if (!response.ok) throw new Error('Could not load the exercises. Refresh to try again.');
  return response.json();
}
export function exerciseUrl(id, context = {}) {
  return 'exercise.html?' + new URLSearchParams({id, ...context});
}
export function selection(bank, topic, format) {
  const section = topics.find(t => t.id === topic);
  return (section ? section.practice.map(id => bank.get(id)) : [...bank.values()]).filter(q => matches(q, format));
}

const rounds = [
  ['forward-fill', 'valid-ipv4', 'mean-word-length', 'nth-volume', 'schema-drift', 'max-jobs'],
  ['first-non-repeating', 'parse-settings', 'split-batches', 'merge-counts', 'normalize-column-name', 'parse-optional-integer', 'follower-counts', 'peak-window', 'csv-column'],
  ['enrich-orders', 'latest-active', 'session-counts', 'utc-totals', 'top-tables', 'missing-daily-partitions', 'event-ids', 'sundays-and-month-ends']
];
export function draw(previous = []) {
  return rounds.map(pool => {
    const available = pool.filter(id => !previous.includes(id));
    return available[Math.floor(Math.random() * available.length)];
  });
}
export function loadMock() {
  try { return JSON.parse(sessionStorage.getItem('python-practice:mock')); }
  catch { return null; }
}
export function saveMock(round) {
  sessionStorage.setItem('python-practice:mock', JSON.stringify(round));
}
