"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { generate, example, types } = require("./generator.js");

const input = { title: "Improve search", description: "Trim whitespace in queries." };

test("the included example produces a complete GitHub task list", () => {
  assert.equal(generate(example), `# Fix duplicate notifications on retry

## Summary
Prevent duplicate email notifications when a background job retries after a timeout.

Related to #128

## Checklist
- [ ] Review the fix for unintended side effects
- [ ] Verify the original bug no longer occurs
- [ ] Add a regression test for the bug
- [ ] Run the existing test suite
- [ ] Update documentation if behavior changed`);
});

test("missing and whitespace-only issue references omit the entire issue line", () => {
  for (const issue of [undefined, "", " \t "]) {
    const output = generate({ ...input, issue });
    assert.ok(output.includes(input.description + "\n\n## Checklist"));
    assert.doesNotMatch(output, /Related to/);
  }
});

test("bare numbers gain one hash and existing references stay intact", () => {
  for (const [issue, expected] of [
    [" 42 ", "#42"],
    ["#42", "#42"],
    ["org/project#42", "org/project#42"],
    ["https://github.com/org/project/issues/42", "https://github.com/org/project/issues/42"],
  ]) {
    assert.ok(generate({ ...input, issue }).includes("\n\nRelated to " + expected + "\n\n"));
  }
});

test("trims fields, keeps title and issue on one line and preserves summary paragraphs", () => {
  const output = generate({
    title: "  Improve\r\nsearch  ",
    description: "  Trim `query`.\r\n\r\nKeep café intact.  ",
    issue: " #1\n#2 ",
  });
  assert.ok(output.startsWith("# Improve search\n\n## Summary\nTrim `query`.\n\nKeep café intact.\n\nRelated to #1 #2\n"));
});

test("missing or whitespace-only required fields are rejected", () => {
  for (const data of [undefined, {}, { title: "Title" }, { description: "Summary" },
    { ...input, title: "  " }, { ...input, description: "\n\t" }]) {
    assert.throws(() => generate(data), /title and change description/);
  }
});

test("omitted and unknown types use the general checklist", () => {
  const expected = generate({ ...input, type: "general" });
  for (const type of [undefined, "", "other", "constructor", "__proto__"]) {
    assert.equal(generate({ ...input, type }), expected);
  }
});

const prompts = {
  general: /unrelated changes/,
  fix: /regression test/,
  feature: /feature against its requirements/,
  docs: /documented commands/,
  refactor: /before and after the refactor/,
  tests: /new tests in isolation/,
};

for (const { value: type, label } of types) {
  test(label + " provides relevant unchecked review, test and documentation tasks", () => {
    const output = generate({ ...input, type });
    const tasks = output.split("## Checklist\n")[1].split("\n");
    assert.ok(tasks.length >= 3);
    assert.ok(tasks.every((task) => /^- \[ \] \S/.test(task)));
    assert.match(output, prompts[type]);
    assert.match(output, /- \[ \] Review/);
    assert.match(output, /test/i);
    assert.match(output, /document|pages/i);
  });
}
