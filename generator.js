"use strict";

const prChecklist = (() => {
  const example = {
    title: "Fix duplicate notifications on retry",
    description: "Prevent duplicate email notifications when a background job retries after a timeout.",
    issue: "#128",
    type: "fix",
  };

  const changes = {
    general: {
      label: "General",
      items: [
        "Review the diff for unrelated changes",
        "Check edge cases and error handling",
        "Add or update tests for the change",
        "Run the relevant test suite",
        "Update affected documentation",
      ],
    },
    fix: {
      label: "Bug fix",
      items: [
        "Review the fix for unintended side effects",
        "Verify the original bug no longer occurs",
        "Add a regression test for the bug",
        "Run the existing test suite",
        "Update documentation if behavior changed",
      ],
    },
    feature: {
      label: "New feature",
      items: [
        "Review the feature against its requirements",
        "Check edge cases and backward compatibility",
        "Test both success and failure paths",
        "Run the existing test suite",
        "Document the new feature with a usage example",
      ],
    },
    docs: {
      label: "Documentation",
      items: [
        "Review the wording for clarity and accuracy",
        "Verify links and cross-references",
        "Test the documented commands or examples",
        "Check the rendered formatting",
        "Update related pages and navigation",
      ],
    },
    refactor: {
      label: "Refactor",
      items: [
        "Review the diff for accidental behavior changes",
        "Check that public interfaces stay compatible",
        "Compare behavior before and after the refactor",
        "Run the existing test suite",
        "Update code comments and technical documentation",
      ],
    },
    tests: {
      label: "Tests",
      items: [
        "Review assertions against expected behavior",
        "Cover edge cases and failure paths",
        "Run the new tests in isolation",
        "Run the full suite to check for shared state",
        "Document any new test setup or fixtures",
      ],
    },
  };

  function generate({ title = "", description = "", issue = "", type } = {}) {
    const singleLine = (text) => text.trim().replace(/[\r\n]+/g, " ");
    const heading = singleLine(title);
    const summary = description.trim().replace(/\r\n?/g, "\n");
    if (!heading || !summary) {
      throw new Error("Enter a PR title and change description.");
    }

    const reference = singleLine(issue);
    const items = Object.hasOwn(changes, type) ? changes[type].items : changes.general.items;
    const sections = [`# ${heading}`, `## Summary\n${summary}`];
    if (reference) {
      const normalized = /^\d+$/.test(reference) ? "#" + reference : reference;
      sections.push(`Related to ${normalized}`);
    }
    sections.push("## Checklist\n" + items.map((item) => "- [ ] " + item).join("\n"));
    return sections.join("\n\n");
  }

  const types = Object.entries(changes).map(([value, { label }]) => ({ value, label }));
  return { example, types, generate };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = prChecklist;
}
