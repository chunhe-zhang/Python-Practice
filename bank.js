import { topics } from './lessons.js?v=3';

const reports = [
  ['Facebook · Menlo Park', '1045835/facebook-data-engineer-menlo-park-jan-2021/', ['forward-fill','nth-volume','schema-drift']],
  ['Facebook · Data engineer phone screen', '281149/facebook-data-engineer/', ['mean-word-length','valid-ipv4','follower-counts']],
  ['Meta · Data engineer phone screen', '1832158/meta-data-engineer-phone-interview/', ['max-jobs']],
  ['Meta · Dublin', '2071096/Meta-or-Dublin-or-Data-Engineer-%28Reject%29/', ['csv-column', 'best-customers']],
  ['Google · Cloud data engineer', '1667457/', ['top-tables']],
  ['Facebook · London', '1084674/Facebook-Data-Engineer-Londonor-Onsite-Scheduled/', ['rank-feeds', 'field-frequency']],
  ['Amazon · Data engineering phone screen', '1017328/amazon-data-engineering-phone-interview-questions/', ['word-counts']],
  ['Facebook · EMEA', '1162907/Facebook-or-Video-Interview-or-Data-Engineer-SQL-and-Python/', ['nth-keys']],
  ['EPAM · Lead data engineer', '6447151/epam-lead-data-engineer-interview-experi-4ycz/', ['sort-records', 'longest-run']],
  ['MathCo · Cloud engineer', '7104436/', ['csv-regions']],
  ['Data engineering · Technical screen', 'https://www.reddit.com/r/hyderabad/comments/1yb1y2b/technical_interview_questions_ai_data_engineering/', ['flatten-object']],
  ['Money Forward · Data engineer', 'https://www.reddit.com/r/dataengineersindia/comments/1to0tly/data_engineer_interview_experience2026_for_money/', ['page-totals']]
];
export const sources = reports.map(([label, path, ids]) => ({
  label, url: path.startsWith('https://') ? path : 'https://leetcode.com/discuss/post/' + path, ids
}));
export const formatLabels = { interview: 'Interview adaptations', mixed: 'Independent practice', drills: 'Lesson exercises' };
const drills = new Set(topics.flatMap(t => t.learn));
export function matches(q, format) {
  if (format === 'interview') return sources.some(report => report.ids.includes(q.id));
  if (format === 'mixed') return !drills.has(q.id);
  if (format === 'drills') return drills.has(q.id);
  return true;
}
export async function loadBank() {
  const response = await fetch('./exercises.json?v=3');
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

// Independent pools keep each round varied without showing a practice draft.
const rounds = [
  ['forward-fill', 'valid-ipv4', 'mean-word-length', 'nth-volume', 'schema-drift', 'max-jobs',
    'rank-feeds', 'field-frequency', 'word-counts', 'sort-records', 'csv-column', 'nth-keys'],
  ['first-non-repeating', 'parse-settings', 'split-batches', 'merge-counts', 'parse-optional-integer',
    'follower-counts', 'peak-window', 'longest-run', 'top-errors', 'paired-deltas', 'order-lines',
    'aligned-row', 'inverted-index', 'best-customers', 'group-stats', 'daily-revenue', 'clean-dates',
    'campaign-matches', 'orphan-orders', 'snapshot-diff', 'batch-diff', 'apply-changes', 'validate-rows'],
  ['enrich-orders', 'latest-active', 'session-counts', 'utc-totals', 'top-tables', 'missing-daily-partitions',
    'event-ids', 'sundays-and-month-ends', 'page-totals', 'csv-regions', 'unpaid-totals', 'daily-streak',
    'asof-prices', 'busy-minutes', 'active-users', 'versioned-state', 'measure-deltas', 'stream-top',
    'pivot-metrics', 'reject-counts', 'dedup-sum', 'stream-summary', 'merge-feeds', 'flatten-object']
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
