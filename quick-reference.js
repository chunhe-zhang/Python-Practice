// Each snippet stands alone. Show the value of the last expression, as in a Python shell.
// Fields are syntax, example, result and an optional expanded explanation.
const samples = {
  "flow": [
    ["def name(x):", "def double(x):\n    return x * 2\ndouble(3)", "6", "def defines a function. The indented lines form its body. Calling double(3) gives x the value 3."],
    ["return value", "def add(a, b):\n    return a + b\nadd(2, 3) * 2", "10", "End the call and send a value back to the caller. print only displays text."],
    ["x is None", "x = 0\nx is None", "False", "None signals a missing value. The test gives True or False and keeps zero valid."],
    ["if a or b:", "x = None\nif x is None or x < 0:\n    x = 0\nx", "0", "Run the indented lines if either test is true. Python skips the second test if the first succeeds."],
    ["abs(x)", "abs(2 - 7)", "5", "Return the distance from zero. Subtract two readings first to measure the size of a change."],
  ],
  "bounds": [
    ["range(start, stop, step)", "list(range(5, 0, -2))", "[5, 3, 1]", "Start here, add step each time and stop before the endpoint. A negative step counts down. Zero is invalid."],
    ["list(range(n))", "list(range(4))", "[0, 1, 2, 3]", "range(n) starts at 0 and stops before n. list collects the values so you can see them."],
    ["range(start, stop)", "list(range(2, 5 + 1))", "[2, 3, 4, 5]", "The default step is 1. Add 1 to an integer endpoint to include it when counting up."],
  ],
  "alignment": [
    ["for x in items:", "total = 0\nfor x in [2, 3]:\n    total = total + x\ntotal", "5", "Visit each item in order. Indent the lines that should run once per item."],
    ["i, value = pair", "i, value = (1, 'b')\nvalue", "'b'", "Unpack two values into two names. A loop can unpack each pair the same way."],
    ["enumerate(items)", "list(enumerate('ab'))", "[(0, 'a'), (1, 'b')]", "Pair each value with its position, starting at 0. list makes all the pairs visible."],
    ["enumerate(items, 1)", "list(enumerate('ab', 1))", "[(1, 'a'), (2, 'b')]", "Start numbering at 1. The original sequence stays the same."],
    ["zip(a, b)", "list(zip('abc', [4, 5]))", "[('a', 4), ('b', 5)]", "Pair items in order. The extra letter in the longer input is left out."],
    ["items.append(x)", "items = []\nitems.append(3)\nitems", "[3]", "Square brackets create a list. append adds one item to its end and changes that list in place."],
  ],
  "slicing": [
    ["items[i]", "'ABCDE'[0], 'ABCDE'[-1]", "('A', 'E')", "Index 0 is the first item. Negative indices count back from the end, starting at −1."],
    ["items[start:stop]", "'ABCDE'[1:4]", "'BCD'", "Take positions from start up to, but excluding, stop. Position 1 is B."],
    ["items[-k:]", "'ABCDE'[-2:]", "'DE'", "Start k places from the end and keep the rest. For k = 0 this gives the whole sequence."],
    ["items[::step]", "'ABCDE'[::2]", "'ACE'", "An omitted start or stop uses the sequence boundary. A step of 2 skips every other item."],
    ["items[::-1]", "'ABCDE'[::-1]", "'EDCBA'", "Step backwards by one to make a reversed copy."],
    ["items[-k:][::-1]", "'ABCDE'[-2:][::-1]", "'ED'", "Read chained slices from left to right. Take DE first, then reverse it."],
  ],
  "early-stop": [
    ["len(items)", "len('cat')", "3", "Count the elements in a sequence. An empty sequence has length 0."],
    ["for item in items", "def first(xs):\n    for x in xs:\n        if x > 0:\n            return x\nfirst([-1, 3, 5])", "3", "Loop through the input in order. A return inside the loop stops at the first match."],
    ["return None", "def find(xs):\n    for x in xs:\n        if x == 3:\n            return x\n    return None\nfind([1, 2])", "None", "Return a missing value after all candidates fail. Align this return with the loop."],
  ],
  "strings": [
    ["text.lower()", "'New York'.lower()", "'new york'", "A method acts on the value before the dot. lower returns a lowercase string."],
    ["text.split()", "' a  b '.split()", "['a', 'b']", "Split on runs of whitespace and drop leading and trailing whitespace."],
    ["text.split(sep)", "'a,,b'.split(',')", "['a', '', 'b']"],
    ["sep.join(words)", "'-'.join('New York'.lower().split())", "'new-york'", "Put the separator between strings. Methods can be chained when the next one accepts the previous result."],
  ],
  "search": [
    ["text.find(part)", "'banana'.find('na'), 'banana'.find('x')", "(2, -1)", "Return the first matching index. A missing substring gives −1."],
    ["text.find(part, start)", "'banana'.find('na', 3)", "4"],
    ["text.startswith(prefix)", "'report.csv'.startswith('rep')", "True"],
    ["i == -1", "i = 'abc'.find('/')\ni == -1", "True", "A single = assigns a value. Two equal signs compare values and return a Boolean."],
  ],
  "palindrome": [
    ["left, right = 0, len(s) - 1", "s = 'level'\nleft, right = 0, len(s) - 1\nleft, right", "(0, 4)", "The final index is one less than the length because positions start at zero."],
    ["text[left] != text[right]", "'cat'[0] != 'cat'[-1]", "True", "Compare two characters. The result is True when they differ."],
    ["while left < right", "left, right = 0, 4\nwhile left < right:\n    left += 1\n    right -= 1\nleft, right", "(2, 2)", "Repeat while the condition is true. Move a pointer each time so the loop ends when they meet or cross."],
    ["i += 1", "i = 2\ni += 1\ni", "3", "Add one and store it back in i. Similarly, i -= 1 moves a position back."],
  ],
  "runs": [
    ["best = current = 0", "best = current = 0\ncurrent += 1\nbest, current", "(0, 1)", "Give both counters the same starting value. Updating one integer leaves the other unchanged."],
    ["i == 0", "i = 0\ni == 0", "True", "The first character always starts a run. Check this before comparing it with the previous character."],
    ["text[i - 1]", "text = 'aab'\ni = 2\ntext[i - 1]", "'a'"],
    ["else:", "n = 1\nif 'a' != 'a':\n    n = 1\nelse:\n    n += 1\nn", "2", "Run this branch only when the if test fails. A repeat extends the current run."],
    ["max(best, current)", "max(4, 2)", "4", "Keep the larger number even when the current run gets shorter."],
  ],
  "prefix": [
    ["if not words:", "words = []\nnot words", "True", "An empty list is false in a condition. Check it before trying to read words[0]."],
    ["word.startswith(prefix)", "'plane'.startswith('pla')", "True"],
    ["prefix[:-1]", "'plane'[:-1]", "'plan'"],
  ],
  "sets": [
    ["set()", "seen = set()\nlen(seen)", "0", "Create an empty collection of unique items. Repeated values occupy one place."],
    ["x in seen", "'a' in {'a', 'b'}", "True", "Membership returns True if the value is already in the set."],
    ["seen.add(x)", "seen = {'a'}\nseen.add('a')\nlen(seen)", "1", "Add one item in place. Adding the same item twice leaves the size unchanged."],
  ],
  "counts": [
    ["counts[ch]", "counts = {}\ncounts['a'] = 2\ncounts['a']", "2", "A dictionary maps keys to values. Square brackets read or assign the value for a key."],
    ["counts.get(ch, 0)", "{'a': 2}.get('b', 0)", "0", "Read a key without creating it. Use the default if the key is missing."],
    ["counts[ch] += 1", "counts = {'a': 2}\ncounts['a'] += 1\ncounts", "{'a': 3}"],
    ["Counter(text)", "from collections import Counter\nc = Counter('aba')\nc['a'], c['z']", "(2, 0)", "Import Counter from the standard library to tally each character in one pass. Missing keys read as zero."],
    ["counts.values()", "list({'a': 2, 'b': 1}.values())", "[2, 1]", "Iterate over the counts without their keys."],
    ["sum(test for x in items)", "sum(n >= 2 for n in [3, 1, 2])", "2", "A generator produces one result at a time. sum adds them, counting True as 1 and False as 0."],
  ],
  "unique": [
    ["from collections import Counter", "from collections import Counter\nCounter('tea')['t']", "1", "Bring Counter into scope so you can use it by name. It counts how often each item appears."],
    ["counts = Counter(text)", "from collections import Counter\ncounts = Counter('aba')\ncounts['a']", "2"],
    ["counts[ch] == 1", "counts = {'a': 2, 'b': 1}\ncounts['b'] == 1", "True", "Check characters in their original order. Only b passes this test in aba."],
  ],
  "anagram": [
    ["Counter(a) == Counter(b)", "from collections import Counter\nCounter('tea') == Counter('eat')", "True"],
    ["text.lower()", "'Tea'.lower()", "'tea'"],
  ],
  "two-sum": [
    ["target - x", "target, x = 9, 4\ntarget - x", "5"],
    ["seen.setdefault(x, i)", "seen = {4: 0}\nseen.setdefault(4, 3)", "0", "Insert i only when x has no value yet. An existing index is returned and preserved."],
  ],
  "iso": [
    ["date.fromisoformat(text)", "from datetime import date\ndate.fromisoformat('2024-02-29')", "datetime.date(2024, 2, 29)", "Import date and parse an ISO string into a date object for arithmetic."],
    ["timedelta(days=n)", "from datetime import date, timedelta\ndate(2024, 2, 28) + timedelta(days=2)", "datetime.date(2024, 3, 1)", "The keyword days specifies the length of a time interval. Adding it can cross a month boundary."],
    ["day.isoformat()", "from datetime import date\ndate(2025, 1, 5).isoformat()", "'2025-01-05'", "Turn a date back into a string with padded month and day numbers."],
    ["(end - start).days", "from datetime import date\nstart = date(2024, 12, 31)\nend = date(2025, 1, 2)\n(end - start).days", "2", "Subtract dates to get a duration. Read its days attribute without parentheses."],
  ],
  "weekday": [
    ["day.weekday()", "from datetime import date\ndate(2025, 1, 5).weekday()", "6"],
    ["(target - current) % 7", "(0 - 4) % 7", "3", "The remainder after division by 7 wraps a negative gap into 0–6 days. Friday (4) to Monday (0) takes three days."],
  ],
  "sundays": [
    ["date.fromisoformat(text)", "from datetime import date\ndate.fromisoformat('2025-01-03')", "datetime.date(2025, 1, 3)"],
    ["(6 - first.weekday()) % 7", "from datetime import date\nfirst = date(2025, 1, 3)\n(6 - first.weekday()) % 7", "2"],
    ["(last - first).days", "from datetime import date\nfirst = date(2025, 1, 3)\nlast = date(2025, 1, 12)\n(last - first).days", "9"],
    ["range(offset, span + 1, 7)", "list(range(2, 9 + 1, 7))", "[2, 9]", "Advance one week at a time. Adding 1 includes the last day if it is a Sunday."],
    ["first + timedelta(days=i)", "from datetime import date, timedelta\nfirst = date(2025, 1, 3)\nfirst + timedelta(days=2)", "datetime.date(2025, 1, 5)"],
    ["[expr for x in items]", "[3 + i for i in [2, 9]]", "[5, 12]", "A list comprehension evaluates the expression once per item and collects the results in order."],
  ],
  "months": [
    ["monthrange(year, month)", "from calendar import monthrange\nmonthrange(2024, 2)", "(calendar.THURSDAY, 29)", "Return a pair containing the weekday of day one and the number of days in the month. February 2024 had 29 days."],
    ["_, length = pair", "_, length = (3, 29)\nlength", "29", "Unpack a pair and use only its second value. The name _ conventionally marks an unused value."],
    ["day.replace(day=n)", "from datetime import date\ndate(2024, 2, 3).replace(day=29)", "datetime.date(2024, 2, 29)", "Return a new date with the specified day. Keep the original month and year."],
  ],
  "sort": [
    ["sorted(items, key=fn)", "sorted(['cc', 'a', 'bb'], key=len)", "['a', 'cc', 'bb']", "Pass a function as the key. Python orders by its result and keeps the original order for ties."],
    ["lambda x: expr", "pairs = [(1, 8), (2, 3)]\nsorted(pairs, key=lambda p: p[1])", "[(2, 3), (1, 8)]", "Define a small function where you need it. This one reads the second item of each pair."],
    ["(len(s), s)", "words = ['cc', 'a', 'bb']\nsorted(words, key=lambda s: (len(s), s))", "['a', 'bb', 'cc']", "Tuple keys compare left to right. Resolve equal lengths by alphabetical order."],
  ],
  "bisect": [
    ["bisect_left(a, x)", "from bisect import bisect_left\nbisect_left([1, 3, 3, 6], 3)", "1", "In sorted input, insert before equal values. Return the length if every item is smaller."],
    ["bisect_right(a, x)", "from bisect import bisect_right\nbisect_right([1, 3, 3, 6], 3)", "3", "Insert after equal values. Subtract the left index to count matches."],
  ],
  "pointers": [
    ["nums[left] + nums[right]", "nums = [1, 3, 7]\nnums[0] + nums[2]", "8", "Add the two remaining endpoints of a sorted list."],
    ["left += 1", "left = 0\nleft += 1\n[1, 3, 7][left]", "3", "Move to the next item when the sum is too small."],
    ["right -= 1", "right = 2\nright -= 1\n[1, 3, 7][right]", "3", "Move back one item when the sum is too large."],
  ],
  "window": [
    ["1 <= k <= len(nums)", "nums = [4, 2, 8]\nk = 4\n1 <= k <= len(nums)", "False", "A chained comparison checks both limits. A valid window includes at least one item and fits the list."],
    ["sum(nums[:k])", "nums = [4, 2, 8]\nsum(nums[:2])", "6", "Add the first k numbers to initialize the window."],
    ["nums[i - k]", "nums = [4, 2, 8]\ni, k = 2, 2\nnums[i - k]", "4", "When 8 enters a window of length 2, remove 4 and keep 2."],
  ],
  "variable": [
    ["last[ch]", "last = {'a': 0}\nlast['a'] = 3\nlast['a']", "3", "Store the most recent position under the character key. A later assignment replaces the old index."],
    ["max(left, last[ch] + 1)", "left = 3\nlast = {'a': 0}\nmax(left, last['a'] + 1)", "3", "Move beyond the previous occurrence without moving backwards. A repeat before left changes nothing."],
  ],
  "clock": [
    ["int(s)", "int('08')", "8", "Convert a string of decimal digits into an integer so you can do arithmetic."],
    ["map(int, parts)", "h, m = map(int, '08:05'.split(':'))\nh, m", "(8, 5)", "Apply int to each piece as it is read. Unpack the two numbers into hour and minute."],
    ["divmod(total, 60)", "divmod(125, 60)", "(2, 5)", "Divide by 60 and return the whole hours and leftover minutes together."],
    ["total % 1440", "(-5) % 1440", "1435"],
    ["f\"{n:02d}\"", "n = 7\nf\"{n:02d}\"", "'07'", "An f-string inserts the value in braces. The format 02d pads a decimal integer to at least two digits with zeros."],
  ],
  "overlap": [
    ["max(a, c)", "max(2, 4)", "4", "For [2, 6) and [4, 9), the later start is the first shared instant."],
    ["min(b, d)", "min(6, 9)", "6", "Choose the earlier end. Here the shared interval ends at 6."],
    ["start < end", "start, end = 6, 6\nstart < end", "False", "Touching endpoints give zero overlap. The start must come strictly before the end."],
  ],
  "merge": [
    ["sorted(intervals)", "sorted([[4, 7], [1, 5], [1, 3]])", "[[1, 3], [1, 5], [4, 7]]"],
    ["merged[-1][1]", "merged = [[1, 3], [5, 7]]\nmerged[-1][1]", "7", "Read the last interval, then its second value. You can also assign to this position to extend it."],
  ],
  "schedule": [
    ["sorted(slots, key=lambda s: s[1])", "slots = [(1, 6), (2, 3)]\nsorted(slots, key=lambda s: s[1])", "[(2, 3), (1, 6)]", "Order by finish time. The second meeting ends sooner even though it starts later."],
    ["start >= free_at", "start, free_at = 3, 3\nstart >= free_at", "True"],
  ],
  "digits": [
    ["s.isascii()", "'A2'.isascii(), '４'.isascii()", "(True, False)", "Test whether all characters are ASCII. Even a letter can pass, so check digits separately."],
    ["s.isdigit()", "'007'.isdigit(), ''.isdigit()", "(True, False)", "Require at least one digit and no other characters. Some non-ASCII digits also pass."],
    ["int(s)", "int('007')", "7"],
  ],
  "parse-date": [
    ["date.fromisoformat(s)", "from datetime import date\ndate.fromisoformat('2024-02-29')", "datetime.date(2024, 2, 29)"],
    ["except ValueError", "from datetime import date\ntry:\n    d = date.fromisoformat('2025-02-29')\nexcept ValueError:\n    d = None\nd", "None", "Try the conversion. If it raises ValueError, run the indented fallback and continue."],
    ["day.isoformat() == s", "from datetime import date\nday = date(2024, 2, 29)\nday.isoformat() == '20240229'", "False", "Compare the standard spelling with the input to enforce the exact dashed format."],
  ],
  "stack": [
    ["stack.append(ch)", "stack = ['(']\nstack.append('[')\nstack", "['(', '[']"],
    ["stack.pop()", "stack = ['(', '[']\nstack.pop()", "'['", "Remove and return the newest item. Check that the stack has an item before popping."],
    ["not stack", "stack = []\nnot stack", "True"],
    ["elif condition:", "ch = ')'\nif ch == '(':\n    kind = 'open'\nelif ch == ')':\n    kind = 'close'\nkind", "'close'", "Check a second condition only when the earlier one failed. An empty stack cannot accept a closing bracket."],
  ],
  "encoding": [
    ["ch.isdigit()", "'3'.isdigit(), 'a'.isdigit()", "(True, False)", "For an ASCII input, distinguish a digit from a letter before converting it."],
    ["n * 10 + int(ch)", "n, ch = 1, '2'\nn * 10 + int(ch)", "12", "Shift the count one decimal place before adding the next digit."],
    ["letter * n", "'a' * 3", "'aaa'"],
  ],
  "math": [
    ["divmod(n, 10)", "divmod(407, 10)", "(40, 7)", "Return the quotient and remainder. For a nonnegative integer, these are the prefix and final digit."],
    ["abs(n)", "abs(-407)", "407"],
    ["while n:", "n = 42\nwhile n:\n    n, digit = divmod(n, 10)\ndigit", "4", "A nonzero integer is true in a condition. Stop as soon as the remaining number is zero."],
  ],
  "business": [
    ["import numpy as np", "import numpy as np\nint(np.sum([2, 3]))", "5", "Import the NumPy library under the short name np. Use a dot to access its functions."],
    ["np.busday_count(a, b)", "import numpy as np\nn = np.busday_count('2025-01-03',\n                    '2025-01-06')\nint(n)", "1", "Count weekdays from a up to, but excluding, b. Friday through the following Monday counts only Friday."],
    ["holidays=dates", "import numpy as np\nn = np.busday_count(\n    '2025-01-03', '2025-01-06',\n    holidays=['2025-01-03']\n)\nint(n)", "0", "Pass dates to skip by keyword. Excluding Friday leaves zero business days before Monday."],
    ["int(result)", "import numpy as np\nint(np.int64(3))", "3"],
  ],
  "masks": [
    ["np.asarray(values)", "import numpy as np\nnp.asarray([4, 1, 7])", "array([4, 1, 7])", "Convert a list to a NumPy array so a single comparison can test every value."],
    ["a > limit", "import numpy as np\na = np.asarray([4, 1, 7])\na > 3", "array([ True, False,  True])", "A mask has one Boolean per element. True marks a match."],
    ["np.flatnonzero(mask).tolist()", "import numpy as np\nmask = [True, False, True]\nnp.flatnonzero(mask).tolist()", "[0, 2]", "Find the zero-based positions of True values. Convert the index array to a Python list."],
  ],
  "factors": [
    ["isqrt(n)", "from math import isqrt\nisqrt(26)", "5", "Return the whole part of the square root. To test primality, include this endpoint among possible divisors."],
    ["n % d == 0", "21 % 3 == 0, 21 % 4 == 0", "(True, False)", "A remainder of zero means d divides n exactly."],
  ],
};

export function referenceRows(topic) {
  const definitions = new Map(topic.tools);
  const examples = samples[topic.id] || [];
  const rows = examples.map(([syntax, code, result, explanation]) => {
    const meaning = explanation || definitions.get(syntax);
    definitions.delete(syntax);
    return [syntax, meaning, code, result];
  });
  return rows.concat([...definitions]);
}
