import { relative } from "node:path";
import { realpathSync } from "node:fs";
import { inspect } from "node:util";

// Node 22's built-in JUnit reporter puts standalone cases directly below
// testsuites and nests suites. CircleCI requires testsuites -> testsuite ->
// testcase. Consume the documented runner events; the Node CLI still owns
// test execution and its exit status, including failures outside test bodies.
const seconds = (milliseconds) => (Math.max(0, Number(milliseconds) || 0) / 1000).toFixed(6);
const marked = (value) => value !== undefined && value !== false;
function xml(value) {
  const entities = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
    "\n": "&#10;",
    "\r": "&#13;",
    "\t": "&#9;",
  };
  return Array.from(String(value ?? ""), (character) => {
    const code = character.codePointAt(0);
    const valid =
      code === 9 ||
      code === 10 ||
      code === 13 ||
      (code >= 32 && code <= 0xd7ff) ||
      (code >= 0xe000 && code <= 0xfffd) ||
      (code >= 0x10000 && code <= 0x10ffff);
    return valid ? (entities[character] ?? character) : "\uFFFD";
  }).join("");
}
const attributes = (values) =>
  Object.entries(values)
    .map(([key, value]) => ` ${key}="${xml(value)}"`)
    .join("");
const counts = (cases) => ({
  tests: cases.length,
  failures: cases.filter((c) => c.failure).length,
  errors: 0,
  skipped: cases.filter((c) => c.skipped).length,
});

export default async function* nodeJunitReporter(source) {
  const files = new Map();
  const fileNames = new Map();
  let duration = 0;
  const suiteFor = (file) => {
    if (file && !fileNames.has(file)) {
      let canonical = file;
      try {
        canonical = realpathSync(file);
      } catch {
        // Keep the original name for synthetic events or an already removed file.
      }
      fileNames.set(file, relative(process.cwd(), canonical) || canonical);
    }
    const name = file ? fileNames.get(file) : "node-test-runner";
    if (!files.has(name))
      files.set(name, { name, stack: [], cases: [], output: [], errors: [], duration: 0 });
    return files.get(name);
  };
  for await (const { type, data } of source) {
    if (type === "test:summary") {
      if (data.file) suiteFor(data.file).duration = data.duration_ms;
      else duration = data.duration_ms;
      continue;
    }
    if (!["test:start", "test:pass", "test:fail", "test:stdout", "test:stderr"].includes(type))
      continue;
    const suite = suiteFor(data.file);
    if (type === "test:stdout" || type === "test:stderr") {
      suite[type === "test:stdout" ? "output" : "errors"].push(data.message);
      continue;
    }
    if (type === "test:start") {
      suite.stack.length = data.nesting;
      suite.stack.push(data.name);
      continue;
    }
    const parents = suite.stack.slice(0, data.nesting);
    suite.stack.length = data.nesting;
    const error = data.details?.error;
    const skipped = marked(data.skip) || marked(data.todo);
    // describe() containers are not cases. Keep a suite's own hook failure;
    // omit only aggregate failures already represented by their child cases.
    if (
      data.details?.type === "suite" &&
      !skipped &&
      (type === "test:pass" || error?.failureType === "subtestsFailed")
    )
      continue;
    suite.cases.push({
      name: [...parents, data.name].join(" > "),
      classname: parents.length ? `${suite.name}: ${parents.join(" > ")}` : suite.name,
      file: suite.name,
      line: data.line ?? 0,
      time: seconds(data.details?.duration_ms),
      skipped,
      skipReason: marked(data.todo)
        ? `TODO: ${data.todo === true ? "" : data.todo}`
        : data.skip === true
          ? "Skipped"
          : data.skip,
      failure:
        type === "test:fail" && !skipped
          ? {
              type: error?.failureType ?? error?.code ?? "testFailure",
              message: error?.message ?? "Test failed",
              detail: inspect(error, { colors: false, depth: 8, customInspect: false }),
            }
          : null,
    });
  }
  const suites = [...files.values()];
  yield `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites${attributes({ name: "Node.js tests", ...counts(suites.flatMap((s) => s.cases)), time: seconds(duration) })}>\n`;
  for (const suite of suites) {
    yield `  <testsuite${attributes({ name: suite.name, ...counts(suite.cases), time: seconds(suite.duration) })}>\n`;
    for (const item of suite.cases) {
      yield `    <testcase${attributes({ name: item.name, classname: item.classname, file: item.file, line: item.line, time: item.time })}>`;
      if (item.skipped) yield `<skipped${attributes({ message: item.skipReason })}/>`;
      if (item.failure)
        yield `<failure${attributes({ type: item.failure.type, message: item.failure.message })}>${xml(item.failure.detail)}</failure>`;
      yield "</testcase>\n";
    }
    if (suite.output.length) yield `    <system-out>${xml(suite.output.join(""))}</system-out>\n`;
    if (suite.errors.length) yield `    <system-err>${xml(suite.errors.join(""))}</system-err>\n`;
    yield "  </testsuite>\n";
  }
  yield "</testsuites>\n";
}
