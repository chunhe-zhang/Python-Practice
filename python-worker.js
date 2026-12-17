import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';

let python;

const judge = String.raw`
import contextlib
import io
import json
import reprlib
import traceback

class OutputBuffer(io.StringIO):
    def write(self, text):
        remaining = 2000 - self.tell()
        if remaining > 0:
            super().write(text[:remaining])
        return len(text)

def same_value(actual, expected):
    if type(actual) is not type(expected):
        return False
    if isinstance(expected, list):
        return len(actual) == len(expected) and all(
            same_value(got, want) for got, want in zip(actual, expected)
        )
    if isinstance(expected, dict):
        return actual.keys() == expected.keys() and all(
            same_value(actual[key], value) for key, value in expected.items()
        )
    return actual == expected

def stream_items(rows, limit):
    for index, row in enumerate(rows):
        if limit is not None and index >= limit:
            raise ValueError("Stop reading immediately after the first failure.")
        yield row

def grade():
    request = json.loads(python_practice_payload)
    function_name = request["fn"]
    output = OutputBuffer()
    repr_value = reprlib.Repr()
    repr_value.maxstring = 200
    repr_value.maxlist = 24
    repr_value.maxdict = 16
    results = []

    try:
        compiled = compile(request["code"], "answer.py", "exec")
    except SyntaxError as error:
        return json.dumps({"error": "".join(traceback.format_exception_only(error)).strip()})

    for case in request["tests"]:
        namespace = {"__name__": "answer"}
        # JSON sent by the browser represents 1.0 as 1.
        if case.get("expectedType") == "float" and case["expected"] is not None:
            case["expected"] = float(case["expected"])
        result = {"expected": repr_value.repr(case["expected"])}
        try:
            with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
                exec(compiled, namespace)
                function = namespace.get(function_name)
                if not callable(function):
                    raise TypeError(f"Define a function named {function_name}.")
                args = case["args"]
                if "streamArg" in case:
                    index = case["streamArg"]
                    args[index] = stream_items(args[index], case.get("readLimit"))
                actual = function(*args)
                result["actual"] = repr_value.repr(actual)
                result["passed"] = same_value(actual, case["expected"])
        except BaseException as error:
            result["passed"] = False
            frames = [frame for frame in traceback.extract_tb(error.__traceback__) if frame.filename == "answer.py"]
            where = "".join(f"Line {f.lineno} in {f.name}\n" for f in frames[-4:])
            result["error"] = where + "".join(traceback.format_exception_only(error)).strip()[:2000]
        results.append(result)

    return json.dumps({"results": results, "stdout": output.getvalue()})

grade()
`;

self.onmessage = async ({ data }) => {
  if (!python) {
    try {
      python = await loadPyodide();
    } catch {
      self.postMessage({ fatal: 'Python could not load. Check your connection and try again.' });
      return;
    }
    self.postMessage({ ready: true });
  }

  try {
    python.globals.set('python_practice_payload', JSON.stringify(data));
    const result = python.runPython(judge, { filename: 'python-practice-runner.py' });
    self.postMessage(JSON.parse(result));
  } catch {
    self.postMessage({ fatal: 'The Python session stopped unexpectedly. Try again.' });
  } finally {
    python.globals.delete('python_practice_payload');
  }
};
