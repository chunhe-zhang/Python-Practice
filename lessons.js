// Lessons share the exercise IDs used by the grader and saved drafts.
export const chapters = [];
export const topics = [];
function chapter(id, title, summary) {
  chapters.push({ id, title, summary, parts: [] });
}

function lesson(id, title, priority, summary, drills, review, intro, operations, question, code, trace, takeaway) {
  const current = chapters.at(-1);
  const learn = drills.split(' ');
  const topic = {
    id, title, priority, summary, learn, chapterId: current.id,
    number: chapters.length + '.' + (current.parts.length + 1),
    practice: [...learn, ...review.split(' ').filter(Boolean)],
    concepts: [intro, { title: 'Python tools', columns: ['Expression', 'Meaning'], rows: operations }],
    examples: [{ question, blocks: [
      { code }, { title: 'Step by step', columns: trace[0], rows: trace.slice(1) }, takeaway
    ] }]
  };
  current.parts.push(topic);
  topics.push(topic);
}

chapter('basics', 'Values, Strings & Lists', 'Handle missing readings, clean raw text, split batches and validate incoming fields.');

lesson('flow', 'Functions, Loops & None', 'Essential',
  'Track a value across rows without losing zeros or empty strings.',
  'forward-fill', 'max-jobs session-counts',
  'A function receives arguments and returns a value. Indentation defines its body. In a scan, initialize the state once before the loop, then update it for each item.',
  [
    ['def f(values):', 'Define a function. Replace the starter’s pass placeholder with your code.'],
    ['for x in values', 'Visit each element in order. A string yields one character at a time.'],
    ['if x is None', 'Test for a missing value. Zero, False and an empty string also fail a simple truth test.'],
    ['if / elif / else', 'Run the first matching branch. Use == for equal values and != for unequal values.'],
    ['out = [] · out.append(x)', 'Make a list, then add one item in place. The call itself returns None.'],
    ['total += x', 'Add x to the running value. Use = for assignment.'],
    ['return out', 'End the function and send the result back. Printing only displays text.']
  ],
  'After each reading, how many missing values have appeared so far?',
  'def missing_so_far(values):\n    count = 0\n    out = []\n    for x in values:\n        if x is None:\n            count += 1\n        out.append(count)\n    return out\n\nmissing_so_far([None, 0, 4, None])',
  [['Reading', 'Count', 'Output so far'], ['None', '1', '[1]'], ['0', '1', '[1, 1]'], ['4', '1', '[1, 1, 1]'], ['None', '2', '[1, 1, 1, 2]']],
  'The append runs on every iteration. Moving it inside the if block would drop both valid readings.');

lesson('strings', 'String Methods & Formatting', 'Essential',
  'Choose a delimiter, preserve empty fields and build a clean label.',
  'normalize-whitespace partition-path', 'mean-word-length word-counts field-frequency sort-records top-tables',
  'Strings are immutable. Each transformation returns a new value. Decide whether whitespace separates words or a literal delimiter separates fields.',
  [
    ['s.strip() · s.rstrip("/")', 'Remove whitespace at both ends, or remove trailing slashes only. strip("_") trims underscores at both ends.'],
    ['s.lower() · s.upper()', 'Convert case. Keep the original when case carries meaning.'],
    ['" a  b ".split()', 'Split on runs of whitespace, giving ["a", "b"].'],
    ['"a,,b".split(",")', 'Split at every comma, giving ["a", "", "b"].'],
    ['a, b = s.split("/")', 'Unpack exactly two fields. A different count raises ValueError.'],
    ['"-".join(parts)', 'Place a dash between strings. The separator owns the method.'],
    ['f"{name}/{key}"', 'Insert values into a formatted string where the braces appear.']
  ],
  'Convert a feed label into a lowercase storage key.',
  'raw = "  EU / Daily Sales  "\nregion, label = raw.lower().split("/")\nslug = "-".join(label.split())\nkey = f"{region.strip()}/{slug}"',
  [['Expression', 'Value'], ['region', '"  eu "'], ['label', '" daily sales  "'], ['slug', '"daily-sales"'], ['key', '"eu/daily-sales"']],
  'The slash separates the two fields. Splitting the label on whitespace also removes its outer spaces.');

lesson('slicing', 'Indexing, Slicing & range', 'Essential',
  'Use exclusive stop positions to process consecutive chunks.',
  'split-batches', 'missing-ids mean-word-length peak-window',
  'Positions begin at zero. An index selects one item. A slice copies a span and excludes its stop position.',
  [
    ['len(xs) · sum(xs)', 'Count items, or add numeric items. For a mean, divide their sum by their count only when the count is positive.'],
    ['xs[0] · xs[-1]', 'First and last items. Both require a nonempty sequence.'],
    ['xs[i:j] · xs[:j] · xs[i:]', 'Take items from i up to j, omit the start for a prefix or omit the stop for a suffix.'],
    ['range(1, 6, 2)', 'Visit 1, 3, 5. The step defaults to 1 and cannot be zero. A single argument sets the stop.'],
    ['for i, x in enumerate(xs)', 'Read a zero-based position and its value together.'],
    ['[len(s) for s in names]', 'A comprehension builds a list by evaluating one expression per item. An optional trailing if filters items.']
  ],
  'Starting at every other sample, collect up to three readings including the starting one.',
  'xs = [4, 9, 3, 8, 1]\nchecks = []\nfor i in range(0, len(xs), 2):\n    checks.append([xs[i], xs[i:i + 3]])',
  [['i', 'xs[i]', 'xs[i:i + 3]'], ['0', '4', '[4, 9, 3]'], ['2', '3', '[3, 8, 1]'], ['4', '1', '[1]']],
  'A slice stops at the end of the list even when its requested stop is larger. A direct read at index 5 would fail.');

lesson('validation', 'Boolean Guards & Integer Parsing', 'Essential',
  'Separate valid numbers from missing or malformed input before conversion.',
  'parse-optional-integer valid-ipv4', 'event-ids',
  'Define the accepted characters first. Python accepts some numeric spellings, such as 1_000, that a strict feed may forbid.',
  [
    ['not s · a and b · a or b', 'An empty string is false. and skips b when a is false. or skips b when a is true.'],
    ['s[0] in "+-"', 'Test membership. Check that s is nonempty before indexing.'],
    ['s.isascii() · s.isdigit()', 'The first excludes non-ASCII characters. The second requires at least one digit and only digits.'],
    ['int(s)', 'Convert decimal text to an integer. Invalid text can raise ValueError.'],
    ['0 <= n <= 59', 'Both bounds must hold. Use < or > for strict limits.'],
    ['try / except ValueError', 'Run a conversion and handle that specific failure. A bare except can hide unrelated errors.']
  ],
  'Validate a two-digit minute field. Keep 00 and reject an extra sign.',
  'def minute(s):\n    if len(s) != 2 or not s.isascii() or not s.isdigit():\n        return None\n    n = int(s)\n    if n < 60:\n        return n\n    return None',
  [['Field', 'Shape valid?', 'Return'], ['"00"', 'Yes', '0'], ['"+4"', 'No', 'None'], ['"60"', 'Yes', 'None'], ['"０３"', 'No', 'None']],
  'Validate before converting when spelling matters. After int("00"), the original width is lost.');

lesson('alignment', 'enumerate, zip & List Comprehensions', 'Essential',
  'Keep positions attached to values and align columns without silently dropping rows.',
  'bad-positions paired-deltas', 'aligned-row reject-counts',
  'Use enumerate when a row number belongs to the original input. Use zip when the same position in two sequences refers to the same observation.',
  [
    ['enumerate(xs, start=1)', 'Yield pairs of position and value. The start changes the labels, leaving the sequence intact.'],
    ['zip(left, right)', 'Pair corresponding items and stop at the shorter input. Check lengths first when truncation is unacceptable.'],
    ['zip(left, right, strict=True)', 'Raise ValueError on unequal lengths when the mismatch is reached.'],
    ['[expr for x in xs if test]', 'Keep only passing items, then compute one result for each.'],
    ['[a if test else b for x in xs]', 'Choose between two values for every item. Output length stays unchanged.']
  ],
  'Which named sensors exceeded their own limit? Keep their original channel numbers.',
  'names = ["cpu", "ram", "disk"]\nvalues = [3, 8, 6]\nlimits = [5, 7, 4]\nrows = zip(names, values, limits, strict=True)\nalerts = [[i, key] for i, (key, x, limit) in enumerate(rows, 1)\n          if x > limit]',
  [['Channel', 'Comparison', 'Output so far'], ['1 · cpu', '3 > 5 is false', '[]'], ['2 · ram', '8 > 7 is true', '[[2, "ram"]]'], ['3 · disk', '6 > 4 is true', '[[2, "ram"], [3, "disk"]]']],
  'Numbering after filtering would label ram as channel 1. Number the source rows first when the output must point back to the input.');

chapter('collections', 'Sets, Dictionaries & Sorting', 'Compare schemas, merge counts, find unique values and rank records with ties.');

lesson('sets', 'Set Membership & Differences', 'Essential',
  'Use a set to answer membership questions and a list to preserve order.',
  'stable-deduplication missing-ids', 'schema-drift missing-daily-partitions',
  'A set keeps distinct hashable items such as strings and integers. Membership is constant time on average. Iterating over a set provides no input-order guarantee.',
  [
    ['set() · set(xs)', 'Build an empty set or collect distinct values. Empty braces create a dictionary.'],
    ['seen.add(x)', 'Insert x in place. Adding it again has no effect.'],
    ['x in seen · x not in seen', 'Check whether x is present or absent.'],
    ['a - b · a & b', 'Keep only values unique to a, or only values common to both sets.'],
    ['a | b · a ^ b', 'Union keeps any member. Symmetric difference keeps members of exactly one set.'],
    ['sorted(values)', 'Return a new ascending list. Strings use lexicographic order.']
  ],
  'Which incoming tags have already appeared earlier in this batch? Keep every repeat.',
  'seen = set()\nrepeats = []\nfor tag in ["b", "a", "b", "b"]:\n    if tag in seen:\n        repeats.append(tag)\n    seen.add(tag)',
  [['Tag', 'Seen before?', 'Repeats'], ['b', 'No', '[]'], ['a', 'No', '[]'], ['b', 'Yes', '["b"]'], ['b', 'Yes', '["b", "b"]']],
  'Checking before insertion distinguishes a new tag from a repeat. A single set of the final values cannot recover the repeated occurrences.');

lesson('maps', 'Dictionary Lookups & Updates', 'Essential',
  'Choose a rule for repeated keys and handle missing keys explicitly.',
  'merge-counts parse-settings', 'latest-active session-counts aligned-row pivot-metrics',
  'A dictionary maps one hashable key to one value. Writing again replaces the value at the same insertion position. Accumulation requires reading the old value first.',
  [
    ['d = {} · d[k] = v', 'Create a mapping, then insert or replace a value.'],
    ['k in d · d[k]', 'Check keys or read a value. A missing key raises KeyError on a direct read.'],
    ['d.get(k, 0)', 'Return the existing value, including None, or 0 when the key is absent. The default is None if omitted.'],
    ['d.items() · d.values()', 'Iterate over key-value pairs or just values. Iteration over d alone gives keys.'],
    ['d.copy()', 'Make a shallow copy. Nested mutable values are still shared.'],
    ['s.partition("=")', 'Return the text before, the separator and the text after the first match. A missing separator leaves the last two fields empty.'],
    ['continue', 'Skip the rest of the current iteration.']
  ],
  'How many bytes did each service send across several reports?',
  'totals = {}\nfor name, size in [["api", 8], ["db", 0], ["api", 4]]:\n    totals[name] = totals.get(name, 0) + size',
  [['Report', 'Previous', 'Totals'], ['api, 8', '0', '{"api": 8}'], ['db, 0', '0', '{"api": 8, "db": 0}'], ['api, 4', '8', '{"api": 12, "db": 0}']],
  'Zero is a recorded total. Filtering out false values would silently remove db.');

lesson('counts', 'Counter & Frequency Maps', 'Essential',
  'Count once, then choose whether to scan the input or the distinct keys.',
  'duplicate-characters first-non-repeating', 'word-counts top-tables stream-top',
  'Import Counter from the standard library to count hashable items. A frequency map needs one entry per distinct item. Counting once avoids rescanning the full input for each candidate.',
  [
    ['from collections import Counter', 'Import the counting class into the current file.'],
    ['c = Counter(xs)', 'Count occurrences in one pass. Keys follow first appearance.'],
    ['c[x]', 'Return the frequency of x, or zero for an absent key.'],
    ['c.items()', 'Visit each distinct item and its count once.'],
    ['c.most_common(2)', 'Return up to two (item, count) pairs. Equal counts follow first appearance.']
  ],
  'Label every event by its frequency across the entire batch.',
  'from collections import Counter\n\nevents = ["ok", "slow", "ok"]\ncounts = Counter(events)\nlabels = [[e, counts[e]] for e in events]',
  [['Position', 'Event', 'Label'], ['0', 'ok', '["ok", 2]'], ['1', 'slow', '["slow", 1]'], ['2', 'ok', '["ok", 2]']],
  'The second scan visits both ok events. Iterating through counts.items() would produce only two rows.');

lesson('sorting', 'Sort Keys, Tuples & Stable Ordering', 'Essential',
  'Rank by one field, break ties with another and distinguish rows from distinct values.',
  'nth-volume', 'max-jobs top-tables session-counts latest-active sort-records nth-keys',
  'A sort key describes what to compare. Equal keys preserve their original relative order. Sorting n items costs O(n log n) time in the worst case.',
  [
    ['sorted(xs, reverse=True)', 'Return the values in descending order. xs.sort() changes a list in place and returns None.'],
    ['key=lambda row: row[1]', 'Give sorted a small function that extracts the comparison value from each row.'],
    ['(a, b)', 'A tuple compares first by a, then by b if the first fields tie.'],
    ['(-score, name)', 'Use a negative number for descending score while keeping names ascending.'],
    ['xs[n - 1] · xs[:n]', 'Select the nth row after checking the rank, or take up to n rows for positive n.'],
    ['break', 'Stop the loop immediately. Use it when no remaining candidate can qualify.']
  ],
  'Order feeds by delay, largest first. For equal delays, show the earlier name.',
  'feeds = [["z", 5], ["m", 3], ["a", 5]]\nordered = sorted(feeds, key=lambda r: (-r[1], r[0]))',
  [['Feed', 'Comparison key', 'Final position'], ['z', '(-5, "z")', '2'], ['m', '(-3, "m")', '3'], ['a', '(-5, "a")', '1']],
  'The second row still has delay 5. The second distinct delay is 3. Decide which unit the rank refers to before sorting.');

lesson('aggregate', 'Composite Keys & Grouped Aggregates', 'Essential',
  'Choose one key per output group and keep only the state each metric needs.',
  'group-stats daily-revenue', 'pivot-metrics csv-regions best-customers measure-deltas',
  'The key defines which records can be combined. A store key gives one value per store. A (store, day) tuple keeps two days at the same store in separate groups.',
  [
    ['key = (site, day)', 'A tuple of hashable fields is a valid dictionary key. Lists cannot be dictionary keys.'],
    ['totals[key] = totals.get(key, 0) + x', 'Accumulate a sum. A missing reading may need a separate rule from a zero reading.'],
    ['min(a, b) · max(a, b)', 'Keep the smaller or larger value. Initialize each group from its first valid reading.'],
    ['sum(xs) / len(xs)', 'Compute a mean for a nonempty list of numbers. A running sum and valid count avoid storing all readings.'],
    ['{k: v for k, v in d.items() if v > 0}', 'Build a new dictionary using only groups whose final total is positive.']
  ],
  'What was the average latency for each service and region? Ignore missing observations.',
  'rows = [["api", "CA", 8], ["db", "CA", None], ["api", "CA", 0], ["api", "US", 6]]\nstats = {}\nfor service, region, ms in rows:\n    if ms is None:\n        continue\n    key = (service, region)\n    total, n = stats.get(key, (0, 0))\n    stats[key] = (total + ms, n + 1)\nmeans = {key: total / n for key, (total, n) in stats.items()}',
  [['Key', 'Updated (sum, count)', 'Mean so far'], ['api, CA', '(8, 1)', '8.0'], ['db, CA', 'Skipped', 'No group'], ['api, CA', '(8, 2)', '4.0'], ['api, US', '(6, 1)', '6.0']],
  'Keep the count of recorded values. Using the number of rows as the denominator changes the result when a group contains missing readings.');

lesson('top-k', 'Top K, Frequencies & Tie Rules', 'Essential',
  'Distinguish exactly k rows, a cutoff with ties and k distinct score levels.',
  'rank-feeds top-errors', 'nth-keys best-customers top-tables csv-regions stream-top',
  'The same counts can produce different correct rankings. Decide which value determines a tie and whether the output may exceed k rows.',
  [
    ['sorted(d.items(), key=lambda p: p[1], reverse=True)', 'Order pairs by value. Equal values keep their input order.'],
    ['sorted(d, key=lambda k: (-d[k], k))', 'Order keys by decreasing value, then by increasing key.'],
    ['ranked[:k]', 'For positive k, take at most k rows. A tie can be split.'],
    ['scores[k - 1]', 'For an in-range rank, this score is the boundary. Include all rows meeting it when ties must survive.'],
    ['sorted(set(scores), reverse=True)', 'Collapse ties before looking up a distinct rank.'],
    ['from heapq import nlargest', 'For a small k, nlargest(k, values) can keep a bounded selection instead of sorting every value. Counts still require space per key.']
  ],
  'Which endpoints qualify for the top two under three different rules?',
  'hits = {"D": 2, "C": 5, "B": 5, "A": 5}\nranked = sorted(hits, key=lambda name: (-hits[name], name))\nexact = ranked[:2]\ncutoff = hits[ranked[1]]\nwith_ties = [name for name in ranked if hits[name] >= cutoff]\nlevels = sorted(set(hits.values()), reverse=True)[:2]\nby_level = [name for name in ranked if hits[name] in levels]',
  [['Rule', 'Boundary', 'Included'], ['Two rows', 'Second position', 'A, B'], ['Two rows with ties', '5 hits', 'A, B, C'], ['Two distinct levels', '5 and 2 hits', 'A, B, C, D']],
  'The sample has at least two rows. Before indexing a real result, handle an empty input, a nonpositive k and a request larger than the available rows.');

chapter('records', 'Records, Lookups & Files', 'Group events, enrich records and read nested JSON or quoted CSV one row at a time.');

lesson('grouping', 'Grouping with defaultdict', 'Essential',
  'Choose a list, set or total for each key according to what one row means.',
  'follower-counts', 'session-counts utc-totals inverted-index best-customers busy-minutes',
  'Grouping changes the unit of the result. If each row is one request and the output needs distinct clients per service, collect client IDs separately inside each service.',
  [
    ['from collections import defaultdict', 'Import a dictionary that can create a value when a missing key is indexed.'],
    ['defaultdict(list)', 'Start an independent empty list per new key. Append to retain every observation.'],
    ['defaultdict(set)', 'Start an empty set per new key. Use add to keep distinct items only.'],
    ['defaultdict(int)', 'Start each key at zero. Use += to accumulate a count or amount.'],
    ['{k: len(v) for k, v in groups.items()}', 'A dictionary comprehension creates one key-value pair per group.'],
    ['groups.get(k)', 'Unlike groups[k], get does not create a missing group.']
  ],
  'Which regions sent traffic to each service? Return a sorted list for each observed service.',
  'from collections import defaultdict\n\nregions = defaultdict(set)\nfor service, region in [["api", "US"], ["api", "US"], ["api", "CA"], ["db", "US"]]:\n    regions[service].add(region)\nresult = {k: sorted(v) for k, v in regions.items()}',
  [['Request', 'Service', 'Regions so far'], ['1', 'api', '["US"]'], ['2', 'api', '["US"]'], ['3', 'api', '["CA", "US"]'], ['4', 'db', '["US"]']],
  'This output omits services with no traffic. To include them, build the final output from the complete service list.');

lesson('lookup', 'Dictionary Joins & Record Selection', 'Essential',
  'Index one stream, preserve the other and resolve repeated keys deterministically.',
  'enrich-orders latest-active', 'session-counts',
  'A lookup can replace a nested scan. Index m reference rows once, then probe for each of n incoming records. That takes O(m + n) time on average and space proportional to the number of indexed keys.',
  [
    ['index[key] = value', 'Last input wins. Use a membership check before assignment for first input wins.'],
    ['if key not in index or version > index[key][0]', 'Keep the highest version. Use >= when the last tied record should win.'],
    ['index.get(key)', 'Preserve each incoming row and supply None for an unmatched reference.'],
    ['if key in index', 'Use this guard to emit only matched records.'],
    ['groups[key].append(value)', 'Keep a list when several reference rows must survive for each key.']
  ],
  'Use the earliest quoted price for each item. Show a price for every requested code.',
  'quotes = [["a", 4, 12], ["a", 2, 9], ["b", 1, 7]]\nfirst = {}\nfor code, day, price in quotes:\n    if code not in first or day < first[code][0]:\n        first[code] = (day, price)\nprices = []\nfor code in ["b", "c", "a"]:\n    if code in first:\n        prices.append(first[code][1])\n    else:\n        prices.append(None)',
  [['Code', 'Selected (day, price)', 'Prices so far'], ['b', '(1, 7)', '[7]'], ['c', 'Missing', '[7, None]'], ['a', '(2, 9)', '[7, None, 9]']],
  'Quote order selects the first occurrence only when days tie. The request list determines output order.');

lesson('json', 'JSON Decoding & Nested Fields', 'Essential',
  'Distinguish malformed input from a valid record with the wrong shape.',
  'event-ids', 'page-totals',
  'JSON Lines stores one document per line. Decode each document separately so a single damaged event does not discard the rest of the batch.',
  [
    ['import json · json.loads(line)', 'Decode text. Objects become dictionaries, arrays become lists and null becomes None.'],
    ['except json.JSONDecodeError', 'Handle invalid JSON syntax. A valid array or null still decodes successfully.'],
    ['isinstance(x, dict)', 'Check for a dictionary before using get. Use str for text or list for arrays.'],
    ['row.get("meta", {})', 'A default helps when the key is absent. An explicit null still yields None.']
  ],
  'Count string tags across valid records, skipping malformed lines and unexpected shapes.',
  'import json\nfrom collections import Counter\n\nlines = [\'{"tags":["x",3,"y"]}\', \'bad\', \'{"tags":null}\', \'{"tags":["x"]}\']\ntotals = Counter()\nfor line in lines:\n    try:\n        row = json.loads(line)\n    except json.JSONDecodeError:\n        continue\n    if isinstance(row, dict) and isinstance(row.get("tags"), list):\n        for tag in row["tags"]:\n            if isinstance(tag, str):\n                totals[tag] += 1',
  [['Line', 'Decision', 'Totals'], ['1', 'Keep x and y', 'x = 1, y = 1'], ['2', 'Invalid syntax', 'Unchanged'], ['3', 'tags is None', 'Unchanged'], ['4', 'Keep x', 'x = 2, y = 1']],
  'Catching the decoder error covers syntax only. The shape checks protect the nested reads.');

lesson('csv', 'CSV Readers, Iterators & Generators', 'Essential',
  'Respect quoted delimiters and consume a file one record at a time.',
  'csv-column', 'csv-regions',
  'A CSV field can contain a comma inside quotes. A reader tracks quoting across fields. Feed it an iterable of lines, such as a file or the list supplied by a coding question.',
  [
    ['import csv · csv.reader(lines)', 'Yield rows of text fields. Empty fields stay empty strings.'],
    ['iter(rows) · next(it, None)', 'Get an iterator and consume one item, using a default when it is exhausted. Skip a header only if one exists.'],
    ['yield value', 'Produce one result and pause the generator. Resume on the next request.'],
    ['list(it)', 'Collect the remaining results in memory. A consumed iterator stays exhausted.'],
    ['with open(path, newline="", encoding="utf-8") as f', 'In a file-based task, read within the block. The file closes when the block ends.']
  ],
  'Stream the names of enabled feeds from a CSV export with a header.',
  'import csv\n\ndef enabled(lines):\n    rows = csv.reader(lines)\n    next(rows, None)\n    for row in rows:\n        if len(row) == 2 and row[1] == "on":\n            yield row[0]\n\nlist(enabled(["name,state", \'"east, daily",on\', "west,off"]))',
  [['Input', 'Parsed fields', 'Action'], ['name,state', '["name", "state"]', 'Skip header'], ['"east, daily",on', '["east, daily", "on"]', 'Yield east, daily'], ['west,off', '["west", "off"]', 'Skip row']],
  'The generator processes one row at a time. Collecting all outputs at the end still needs space for those results.');

lesson('nested', 'Nested Iteration & Row Expansion', 'Essential',
  'Flatten one level or carry parent fields into each child row.',
  'flatten-pages order-lines', 'page-totals inverted-index',
  'A page can contain many records and a record can contain many items. Decide whether to output one row per parent or one per child before choosing where to append.',
  [
    ['out.append(batch)', 'Store the whole batch as one element.'],
    ['out.extend(batch)', 'Append each element of the batch in sequence.'],
    ['[x for batch in pages for x in batch]', 'Read loops from left to right. Flatten one level, preserving encounter order.'],
    ['parent.get("tags") or []', 'Use an empty collection for missing, null or empty tags when the contract permits it.'],
    ['for child in children', 'An empty collection produces no child rows. Emit a separate placeholder if the parent must survive.']
  ],
  'Give every alert its source job, keeping repeated alerts.',
  'jobs = [{"job": "A", "alerts": ["late", "late"]}, {"job": "B"},\n        {"job": "C", "alerts": ["gap"]}]\nrows = []\nfor job in jobs:\n    for alert in job.get("alerts") or []:\n        rows.append([job["job"], alert])',
  [['Job', 'Rows emitted', 'Total rows'], ['A', '["A", "late"] twice', '2'], ['B', 'None', '2'], ['C', '["C", "gap"]', '3']],
  'A job-level amount would repeat on every alert. Aggregate parent amounts before expansion if each job should contribute only once.');

lesson('paths', 'Recursive Traversal & Nested Paths', 'Standard',
  'Visit objects of varying depth and keep fields with the same leaf name distinct.',
  'flatten-object', 'page-totals',
  'When the nesting depth varies, give a helper one current value and its path. A dictionary leads to another level. A leaf ends that branch. Decide how arrays and empty objects should behave.',
  [
    ['def visit(value, path)', 'A helper can call itself on smaller parts of the same structure. Each call has its own path.'],
    ['isinstance(value, dict)', 'Descend into mappings only. Decide separately whether lists represent leaves or repeated records.'],
    ['path + [key]', 'Create a new path for a child without changing its siblings’ paths.'],
    ['".".join(path)', 'Join path components. A literal dot inside a key can make the output ambiguous.']
  ],
  'List the paths of missing fields in an event. Treat every list as a leaf.',
  'def missing_paths(record):\n    found = []\n    def visit(value, path):\n        if isinstance(value, dict):\n            for key, child in value.items():\n                visit(child, path + [key])\n        elif value is None:\n            found.append(".".join(path))\n    visit(record, [])\n    return found\n\nmissing_paths({"src": {"id": None}, "dst": {"id": 0}, "tags": [None]})',
  [['Path', 'Value', 'Action'], ['src.id', 'None', 'Record src.id'], ['dst.id', '0', 'Keep scanning'], ['tags', '[None]', 'List is a single leaf']],
  'The helper stops at a leaf. Very deep structures can exceed the recursion limit. For a bounded interview example, the call depth follows the number of nested objects.');

chapter('pipelines', 'Dates, Patterns & Windows', 'Check daily partitions, convert timestamps, parse logs and maintain a rolling metric.');

lesson('calendar', 'Calendar Arithmetic & Date Ranges', 'Essential',
  'Step through an inclusive interval and handle different month lengths.',
  'last-day-of-month sundays-and-month-ends missing-daily-partitions', 'utc-totals',
  'Parse dates once and compare date objects. A one-day step handles year boundaries and leap days. Format the result only when emitting an output value.',
  [
    ['from datetime import date, timedelta', 'Import a calendar date and a duration. date.fromisoformat("2024-02-28") parses an ISO date.'],
    ['while day <= end', 'Repeat while the condition is true. Advance day on every iteration.'],
    ['day + timedelta(days=1)', 'Move to the next calendar date. (end - day).days gives the distance in days.'],
    ['day.weekday() · day.isoformat()', 'Monday is 0 and Sunday is 6. Format a date as YYYY-MM-DD.'],
    ['day.year · day.month · day.day', 'Read the numeric parts. day.replace(day=1) returns the first date of the same month.'],
    ['from calendar import monthrange', 'monthrange(year, month) returns the first weekday and number of days as a pair.']
  ],
  'For each date through March 1, how many days remain after that day in its month?',
  'from datetime import date, timedelta\nfrom calendar import monthrange\n\nday = date.fromisoformat("2024-02-28")\nend = date.fromisoformat("2024-03-01")\nremaining = {}\nwhile day <= end:\n    length = monthrange(day.year, day.month)[1]\n    remaining[day.isoformat()] = length - day.day\n    day += timedelta(days=1)',
  [['Date', 'Month length', 'Days left'], ['2024-02-28', '29', '1'], ['2024-02-29', '29', '0'], ['2024-03-01', '31', '30']],
  'The loop includes March 1 because the comparison allows equality. If the start exceeds the end, the body never runs.');

lesson('utc', 'Offset Timestamps & UTC', 'Standard',
  'Convert an instant to the reporting time zone before extracting its date.',
  'to-utc', 'utc-totals',
  'An offset tells how far local time is ahead of or behind UTC. A timestamp with +02:00 is two hours ahead. Converting it to UTC subtracts those two hours, which may change the day.',
  [
    ['from datetime import datetime, timezone', 'Import a date with a time and a class for fixed offsets.'],
    ['datetime.fromisoformat(s)', 'Parse an ISO timestamp. An explicit offset gives an aware datetime.'],
    ['t.astimezone(timezone.utc)', 'Keep the same instant and express it in UTC. Replacing tzinfo alone would relabel the clock.'],
    ['t.date().isoformat()', 'Extract the date in the current zone and format it as text.'],
    ['t.strftime("%Y-%m-%dT%H:%M:%SZ")', 'Format through whole seconds. Z is a literal UTC marker, so convert to UTC first.']
  ],
  'Which daily partition receives each event when reporting in UTC?',
  'from datetime import datetime, timezone\n\nstamps = ["2026-01-01T00:30:00+02:00", "2025-12-31T23:10:00-03:00"]\ndays = []\nfor stamp in stamps:\n    instant = datetime.fromisoformat(stamp)\n    days.append(instant.astimezone(timezone.utc).date().isoformat())',
  [['Local time', 'UTC clock', 'Partition'], ['Jan 1, 00:30 +02:00', '22:30', '2025-12-31'], ['Dec 31, 23:10 −03:00', '02:10', '2026-01-01']],
  'A timestamp without an offset needs a source-zone rule before conversion. These exercises always supply the offset.');

lesson('regex', 'Regular Expressions & Capture Groups', 'Optional',
  'Match a field at the start of a log line or replace runs of invalid characters.',
  'normalize-column-name parse-log-level', '',
  'Use literal splitting when a separator is enough. A regular expression is useful when the field has a shape, alternatives or repeated character classes.',
  [
    ['import re · r"\\[ok\\]"', 'A raw string preserves backslashes for the pattern. Escaped brackets match literal brackets.'],
    ['[A-Za-z0-9] · [^A-Za-z0-9]+', 'Match one ASCII letter or digit, or a run of one or more characters outside that class.'],
    ['re.match(pattern, s)', 'Match at the start or return None. re.fullmatch requires the entire string.'],
    ['(ok|fail) · m.group(1)', 'Capture one alternative. Read the first group only after a successful match.'],
    ['flags=re.I · s.lstrip()', 'Ignore case during matching. lstrip removes leading whitespace.'],
    ['re.sub(pattern, replacement, s)', 'Replace all non-overlapping matches and return the new text.']
  ],
  'Extract a numeric run ID, allowing dashes or spaces between the prefix and number.',
  'import re\n\ndef run_id(s):\n    clean = re.sub(r"[- ]+", "-", s.strip())\n    m = re.fullmatch(r"run-([0-9]+)", clean, flags=re.I)\n    if m:\n        return m.group(1)\n    return None',
  [['Input', 'Clean', 'Return'], ['" RUN  07 "', '"RUN-07"', '"07"'], ['"run--12"', '"run-12"', '"12"'], ['"run-4x"', '"run-4x"', 'None']],
  'Capture text when leading zeros are meaningful. Converting the group to an integer would lose them.');

lesson('windows', 'Fixed-Size Sliding Windows', 'Standard',
  'Update a rolling aggregate by adding the incoming value and removing the outgoing one.',
  'peak-window', 'burst-size active-users',
  'A width of three means three consecutive observations. A missing date can make that span longer than three calendar days. Decide what one input position represents before scanning.',
  [
    ['sum(xs[:w])', 'Initialize the first complete window after checking 1 <= w <= len(xs).'],
    ['xs[i] · xs[i - w]', 'At position i, the first value enters and the second leaves.'],
    ['total / w', 'Divide the current sum by a positive window width to obtain a mean.'],
    ['max(a, b) · min(a, b)', 'Keep the larger or smaller value. Initialize from a real window when all totals may be negative.']
  ],
  'Compute a two-observation moving average from four samples.',
  'xs = [6, 2, 8, 4]\nw = 2\ntotal = sum(xs[:w])\nmeans = [total / w]\nfor i in range(w, len(xs)):\n    total += xs[i] - xs[i - w]\n    means.append(total / w)',
  [['Window', 'Change', 'Sum', 'Mean'], ['6, 2', 'Initial', '8', '4.0'], ['2, 8', '+8 − 6', '10', '5.0'], ['8, 4', '+4 − 2', '12', '6.0']],
  'After initialization, each step takes constant time. The scan takes O(n) time and constant extra space beyond the returned list.');

lesson('date-parsing', 'Date Parsing, Validation & Bucketing', 'Essential',
  'Accept multiple formats explicitly and preserve the year when grouping months.',
  'clean-dates', 'daily-streak dedup-sum utc-totals',
  'A valid calendar date can still have the wrong shape for a feed. Parse against the expected format, then format the result back when exact padding matters.',
  [
    ['datetime.strptime(text, fmt)', 'Parse using a specified format. Catch ValueError for impossible dates and mismatched formats.'],
    ['%Y · %m · %d', 'Four-digit year, two-digit month and two-digit day on output. Some directives accept unpadded input.'],
    ['dt.strftime(fmt) == text', 'Check the original text against the canonical spelling.'],
    ['dt.strftime("%Y-%m")', 'Return a year-month key. Grouping by month alone combines different years.']
  ],
  'Count valid shipments by month in a feed that promises DD-MM-YYYY.',
  'from datetime import datetime\n\ncounts = {}\nfmt = "%d-%m-%Y"\nfor raw in ["29-02-2024", "29-02-2025", "1-02-2024", "01-02-2025"]:\n    try:\n        dt = datetime.strptime(raw, fmt)\n    except ValueError:\n        continue\n    if dt.strftime(fmt) == raw:\n        month = dt.strftime("%Y-%m")\n        counts[month] = counts.get(month, 0) + 1',
  [['Raw date', 'Calendar check', 'Month key'], ['29-02-2024', 'Leap day', '2024-02'], ['29-02-2025', 'Invalid', 'Skipped'], ['1-02-2024', 'Valid but unpadded', 'Skipped'], ['01-02-2025', 'Valid', '2025-02']],
  'An ambiguous value such as 03/04/2026 needs an agreed month/day order. A parser cannot infer that business rule from the digits.');

lesson('sequences', 'Consecutive Runs & Session Boundaries', 'Essential',
  'Compare adjacent observations within a key and separate duplicate events from genuine gaps.',
  'longest-run', 'session-counts daily-streak',
  'Order events within the correct entity. A streak continues at an exact step. A session continues while the elapsed time stays within a threshold. Those two tests differ when times repeat.',
  [
    ['sorted(set(ids))', 'Sort distinct observations when duplicated IDs should not break a streak.'],
    ['current - previous', 'Subtract numeric positions, or use (day - previous_day).days for calendar dates.'],
    ['previous is None', 'Start a new run on the first observation, even if its time is zero.'],
    ['gap > limit · gap >= limit', 'Choose whether equality stays in the session. Compare with the previous event, not the start of the session.'],
    ['x - 1 not in seen', 'For consecutive integers, a missing predecessor identifies a start. Walking from starts only can avoid sorting.']
  ],
  'Assign a group number to each sample. A gap of more than five minutes opens a new group.',
  'previous = None\ngroup = 0\nlabels = []\nfor t in sorted([12, 0, 5, 5, 17]):\n    if previous is None or t - previous > 5:\n        group += 1\n    labels.append([t, group])\n    previous = t',
  [['Minute', 'Gap', 'Group'], ['0', 'First', '1'], ['5', '5', '1'], ['5', '0', '1'], ['12', '7', '2'], ['17', '5', '2']],
  'For interleaved users, one shared previous time mixes unrelated events. Keep a previous time per user or process each user separately.');

chapter('quality', 'Data Quality & Reconciliation', 'Match records across feeds, detect differences and apply changes safely under retries.');

lesson('cardinality', 'Join Cardinality & Missing Matches', 'Essential',
  'Distinguish a lookup, an existence check and a join that emits every matching pair.',
  'orphan-orders campaign-matches', 'unpaid-totals best-customers',
  'If a key appears twice on the left and three times on the right, an inner join emits six matching pairs. When the question asks only whether a match exists, each left row should be considered once.',
  [
    ['set(keys)', 'A membership index answers whether a match exists. A missing key identifies an unmatched row.'],
    ['{row["id"]: row for row in rows}', 'Use one value per ID only when keys are unique or the last row should win.'],
    ['index[key].append(row)', 'With defaultdict(list), retain all matching records in input order.'],
    ['index.get(key, [])', 'A missing match produces zero pairs. Use a single placeholder if a left join must retain that row.'],
    ['key is not None', 'Python can match None to None as a dictionary key. Exclude missing keys for ordinary SQL equality semantics.']
  ],
  'How many alert deliveries would each team produce if every subscriber receives every alert?',
  'from collections import Counter\n\nalerts = ["A", "A", "B", "C"]\nsubscriptions = ["A", "A", "A", "B"]\nleft = Counter(alerts)\nright = Counter(subscriptions)\ndeliveries = {team: n * right[team] for team, n in left.items()}',
  [['Team', 'Alerts × subscribers', 'Deliveries'], ['A', '2 × 3', '6'], ['B', '1 × 1', '1'], ['C', '1 × 0', '0']],
  'Counting pairs requires only frequencies. Listing the actual pairs requires retaining the matching records and paying for every emitted row.');

lesson('reconcile', 'Set, Multiset & Value Comparisons', 'Essential',
  'Choose whether a discrepancy means a missing key, a changed value or a different number of copies.',
  'snapshot-diff batch-diff', 'measure-deltas schema-drift',
  'Two loads can have equal row counts and still disagree. Decide whether the key should be unique before collapsing rows into a dictionary.',
  [
    ['set(a) ^ set(b)', 'Find keys present on exactly one side. This loses multiplicity.'],
    ['set(a) & set(b)', 'Restrict value comparisons to keys present on both sides.'],
    ['k in d', 'Distinguish an absent key from a key whose recorded value is None.'],
    ['Counter(rows)', 'Count repeated hashable records. A tuple can represent a composite record.'],
    ['actual[k] - expected[k]', 'Subtract individual counts for signed differences. Subtracting two Counter objects directly drops nonpositive results.']
  ],
  'Two loads both have three rows. How many individual copies disagree?',
  'from collections import Counter\n\nleft = Counter(["a", "a", "b"])\nright = Counter(["a", "b", "b"])\ngaps = []\nfor key in sorted(set(left) | set(right)):\n    if left[key] != right[key]:\n        gaps.append([key, left[key], right[key]])',
  [['ID', 'Left copies', 'Right copies'], ['a', '2', '1'], ['b', '1', '2']],
  'The sets are identical. One copy of a disappeared and one extra copy of b appeared. Signed discrepancies sum to zero, so comparing only totals misses both.');

lesson('validation-rules', 'Record Validation & Reject Reasons', 'Essential',
  'Check presence, type and business rules in a predictable order.',
  'validate-rows', 'reject-counts aligned-row page-totals',
  'When a row has several defects, decide whether the output needs one reason or all reasons. For one reason, put the highest-priority rule first.',
  [
    ['"id" in row · row.get("id")', 'Membership tests presence. get returns a fallback for a missing field.'],
    ['isinstance(value, str)', 'Validate the type before calling a string method such as strip.'],
    ['type(x) is int', 'Check for a plain integer. isinstance(True, int) is true because bool is an int subclass.'],
    ['all(checks) · any(checks)', 'Require every check or at least one. On empty input all is true and any is false.'],
    ['return reason', 'A helper can stop at the first failed rule and give its caller a consistent label.']
  ],
  'Classify a partition count as missing, malformed, empty or ready.',
  'def state(row):\n    if "count" not in row:\n        return "missing"\n    x = row["count"]\n    if type(x) is not int or x < 0:\n        return "malformed"\n    if x == 0:\n        return "empty"\n    return "ready"',
  [['Row', 'Decisive check', 'Result'], ['{}', 'Key absent', 'missing'], ['{"count": False}', 'Boolean', 'malformed'], ['{"count": 0}', 'Valid zero', 'empty'], ['{"count": 7}', 'Positive', 'ready']],
  'Checking if x is false would collapse malformed data and a valid empty partition into the same outcome.');

lesson('changes', 'Change Events, Deletes & Idempotency', 'Essential',
  'Keep updates correct when records are replayed, deleted or delivered out of order.',
  'apply-changes', 'dedup-sum versioned-state latest-active',
  'An idempotent load produces the same final state when the same batch is replayed. A business key identifies a record. An event ID identifies one change to that record.',
  [
    ['state = initial.copy()', 'Copy a flat snapshot before changing it. Nested objects remain shared.'],
    ['state[key] = value', 'Insert or replace a value. Repeating the same assignment does not add to the balance.'],
    ['state.pop(key, None)', 'Remove a key when present and tolerate a repeated deletion.'],
    ['seen.add(event_id)', 'Record an event before adding its contribution again on a later retry.'],
    ['latest[key] = (version, operation)', 'Keep the newest operation, including a deletion marker, until older events can no longer arrive.'],
    ['_, action = pair', 'Unpack both fields. The name _ signals that the first value will be ignored.']
  ],
  'Why can a late shipment update bring back a canceled record?',
  'events = [("a", 2, "open"), ("a", 5, "cancel"), ("a", 4, "ship")]\nlatest = {}\nfor key, version, action in events:\n    if key not in latest or version > latest[key][0]:\n        latest[key] = (version, action)\nactive = [key for key, (_, action) in latest.items() if action != "cancel"]',
  [['Arrival', 'Retained version', 'Visible?'], ['2 · open', '2', 'Yes'], ['5 · cancel', '5', 'No'], ['4 · ship', '5', 'No']],
  'Removing the version together with the canceled record would allow version 4 back in. Retain the deletion marker for comparison and filter it when producing the snapshot.');

chapter('streams', 'Streams & Time Intervals', 'Read data once, merge sorted feeds and track activity across overlapping time windows.');

lesson('streaming', 'One-Pass Iteration & Bounded State', 'Essential',
  'Process a stream without indexing it or keeping all input records in memory.',
  'first-failure stream-summary', 'stream-top csv-regions',
  'A one-pass iterator can represent lines from a file or records from a cursor. Reading one item consumes it. A second loop starts where the first stopped.',
  [
    ['iter(xs) · next(it, default)', 'Read the next item or return a default after exhaustion. An iterator has no general length or indexing operation.'],
    ['enumerate(it, 1)', 'Track positions while consuming the stream once.'],
    ['return · break', 'Stop as soon as the outcome is known. Reading more records may be expensive.'],
    ['i % 2', 'The remainder after division by two. With 1-based positions it is zero at the end of every pair.'],
    ['yield total', 'Emit a completed result from a generator without building the entire output first.'],
    ['for key, x in it', 'A change of key finishes a contiguous group. After exhaustion, emit the final pending group once.']
  ],
  'Emit the maximum seen in each consecutive block of two readings, including the short final block.',
  'def block_peaks(values):\n    peak = None\n    for i, x in enumerate(values, 1):\n        if peak is None or x > peak:\n            peak = x\n        if i % 2 == 0:\n            yield peak\n            peak = None\n    if peak is not None:\n        yield peak\n\nlist(block_peaks(iter([5, 2, 0, 4, -2])))',
  [['Position', 'Pending peak', 'Emitted'], ['1', '5', '—'], ['2', 'Cleared', '5'], ['3', '0', '—'], ['4', 'Cleared', '4'], ['End', '−2', '−2']],
  'The remainder i % 2 is zero after each complete pair. Only the position and current peak are retained. The caller chooses whether to collect the emitted values.');

lesson('two-pointers', 'Two Pointers & Ordered Lookups', 'Standard',
  'Move forward through two sorted inputs and reuse the last eligible record.',
  'merge-feeds', 'asof-prices',
  'With sorted inputs, a row that is too early to match the current target cannot match any later target either. Each pointer moves forward at most the length of its input.',
  [
    ['i = 0 · j = 0', 'Track the next unused position on each side.'],
    ['i < len(a) and j < len(b)', 'Check both bounds before comparing current elements.'],
    ['a[i] <= b[j]', 'For a stable merge, take the left item on equality when the contract says left first.'],
    ['out.extend(a[i:])', 'After a merge, append the unconsumed tail. For an intersection, discard it.'],
    ['while t <= target', 'For an as-of lookup, consume all eligible updates and retain the last one, including ties if allowed.']
  ],
  'Which sorted batch IDs appear on both sides? Match each copy at most once.',
  'a = [1, 3, 3, 7]\nb = [2, 3, 7]\ni = j = 0\nout = []\nwhile i < len(a) and j < len(b):\n    if a[i] < b[j]:\n        i += 1\n    elif a[i] > b[j]:\n        j += 1\n    else:\n        out.append(a[i])\n        i += 1\n        j += 1',
  [['Compared', 'Advance', 'Output'], ['1, 2', 'Left', '[]'], ['3, 2', 'Right', '[]'], ['3, 3', 'Both', '[3]'], ['3, 7', 'Left', '[3]'], ['7, 7', 'Both', '[3, 7]']],
  'The scan takes O(n + m) time. Sorting unsorted inputs first adds a separate cost.');

lesson('intervals', 'Interval Overlap & Coverage', 'Standard',
  'Merge overlapping ranges and measure elapsed time without double counting.',
  'downtime', 'busy-minutes',
  'A half-open interval [start, end) covers end minus start units. A job ending at 5 and another starting at 5 share no time, though a continuous-coverage report may combine them.',
  [
    ['max(a, c) · min(b, d)', 'For [a, b) and [c, d), the later start and earlier end bound the intersection.'],
    ['max(0, end - start)', 'Clamp the intersection length at zero for disjoint ranges.'],
    ['sorted(rows, key=lambda r: r[0])', 'Process intervals in start order so the next start cannot move backward.'],
    ['start <= right', 'Merge touching intervals. Use strict inequality when touching must remain separate.'],
    ['right = max(right, end)', 'Never shorten the active interval when the next one lies inside it.']
  ],
  'How many idle minutes lie between the first start and the last finish?',
  'jobs = [[1, 8], [3, 4], [6, 9], [11, 14]]\nright = jobs[0][1]\nidle = 0\nfor start, end in jobs[1:]:\n    idle += max(0, start - right)\n    right = max(right, end)',
  [['Interval', 'Furthest end', 'Idle minutes so far'], ['[1, 8)', '8', '0'], ['[3, 4)', '8', '0'], ['[6, 9)', '9', '0'], ['[11, 14)', '14', '2']],
  'The example starts with a nonempty sorted list. Handle empty input before reading the first interval.');

lesson('time-windows', 'Time-Based Windows & deque', 'Standard',
  'Expire records by timestamp and keep a count for values that appear more than once.',
  'burst-size', 'active-users',
  'For an interval (t − width, t], the number of rows changes at each observation. Process records in time order and discard everything at or before the left boundary.',
  [
    ['from collections import deque', 'Import a double-ended queue. deque() creates an empty queue.'],
    ['q.append(item) · q.popleft()', 'Insert at the right and remove the oldest item from the left in constant time.'],
    ['while q and q[0][0] <= cutoff', 'Test the oldest timestamp. A long gap may expire many records at once.'],
    ['counts[key] -= 1', 'Subtract one occurrence. Remove a key when its last live occurrence expires before counting distinct keys.']
  ],
  'How many bytes were received during the last three minutes after each arrival?',
  'from collections import deque\n\nq = deque()\ntotal = 0\nout = []\nfor t, size in [(0, 4), (2, 5), (3, 1), (8, 7)]:\n    while q and q[0][0] <= t - 3:\n        _, old = q.popleft()\n        total -= old\n    q.append((t, size))\n    total += size\n    out.append(total)',
  [['Minute', 'Expired sizes', 'Live total'], ['0', '—', '4'], ['2', '—', '9'], ['3', '4', '6'], ['8', '5 and 1', '7']],
  'Every record enters and leaves at most once, so the full scan is linear. A queue holds only the live window, which can still be large during a burst.');
