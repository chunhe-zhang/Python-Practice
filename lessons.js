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
    ['def f(values)', 'Define a function. Replace the starter’s pass placeholder with your code.'],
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
  'normalize-whitespace partition-path', 'mean-word-length schema-drift top-tables',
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
  'merge-counts parse-settings', 'latest-active session-counts',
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
  'duplicate-characters first-non-repeating', 'top-tables',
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
  'nth-volume', 'max-jobs top-tables session-counts latest-active',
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

chapter('records', 'Records, Lookups & Files', 'Group events, enrich records and read nested JSON or quoted CSV one row at a time.');

lesson('grouping', 'Grouping with defaultdict', 'Essential',
  'Choose a list, set or total for each key according to what one row means.',
  'follower-counts', 'session-counts utc-totals',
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

lesson('json', 'JSON Decoding & Nested Fields', 'Standard',
  'Distinguish malformed input from a valid record with the wrong shape.',
  'event-ids', '',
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

lesson('csv', 'CSV Readers, Iterators & Generators', 'Standard',
  'Respect quoted delimiters and consume a file one record at a time.',
  'csv-column', 'top-tables',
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
  'peak-window', '',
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
