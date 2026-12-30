# Python Live Coding

[Open the site](https://chunhe-zhang.github.io/Python-Practice/) to practice short Python functions in your browser.

- **Learn** has 19 Knowledge lessons and 17 Patterns across eight chapters. Each lesson has an editable example, a trace of the original function, more cases and a separate drill. Submit a passing drill to complete the lesson.
- **Practice** has 40 independent problems. Filter by topic, Important, NumPy options or completion. The first two problems cover finding the first non-repeating character and listing Sundays in an inclusive date range.
- **Mock Interview** draws three problems from separate pools. Drafts and scores for the current round stay in the tab. Passing an exercise also counts toward Practice.

Running or saving a lesson example checks its displayed cases. These checks do not prove equivalence for every possible input. Saved examples, regular drafts and solved flags are local to the current browser. The new bank uses distinct IDs so older drafts and solved flags cannot complete new questions.

## Local development

Serve this folder over HTTP. The first run loads Pyodide from jsDelivr. NumPy loads on demand when referenced in code. The editor bundle is checked in. To rebuild it, run `pnpm install --frozen-lockfile` and `pnpm build` inside `editor`.

Lesson content, Practice tags and importance flags live in `lessons.js`. Function signatures, statements and test cases live in `exercises.json`. `bank.js` maps the first Practice tag to a mock interview pool. All grading runs on the client, so test cases are inspectable.
