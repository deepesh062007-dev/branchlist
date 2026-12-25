# Branchlist · Offline PR checklist generator

Contributors often have to piece together a pull request description, a link to the issue and a plan for testing. Branchlist gives SWoC contributors a starting draft with unchecked tasks tailored to the change. For example, a bug fix calls for a regression test, while a documentation change calls for testing the instructions and checking links.

## Use it offline

1. Open [index.html](index.html) in a modern browser with JavaScript enabled. Keep `styles.css`, `generator.js` and `app.js` beside it. No server, build step, account or installation is needed.
2. Replace the sample **PR title** and **Change description**. Both are required.
3. Optionally enter an issue number such as `128`, a reference such as `#128` or `owner/repo#128`, or an issue URL. A blank field omits the reference. The generator uses “Related to” so it makes no claim that the change resolves the issue.
4. Pick **Bug fix**, **New feature**, **Documentation**, **Refactor** or **Tests**. Use **General** when no specific type fits.
5. Select **Generate checklist**. Edit the Markdown directly to match your project's PR template. Switch to **Preview** to check the basic structure. Changing form fields only updates the draft when you generate again. The app asks before replacing manual edits.
6. Select **Copy Markdown** to copy the current draft, including edits, from either view. If the browser blocks clipboard access, the app selects the Markdown for manual copying with Ctrl+C or Command+C.

Use **Load example** to restore the sample at any time. All controls are keyboard accessible. Use Tab to move between them and Escape to close the help dialog.

## Example

The built-in **Bug fix** example produces this draft.

```markdown
# Fix duplicate notifications on retry

## Summary
Prevent duplicate email notifications when a background job retries after a timeout.

Related to #128

## Checklist
- [ ] Review the fix for unintended side effects
- [ ] Verify the original bug no longer occurs
- [ ] Add a regression test for the bug
- [ ] Run the existing test suite
- [ ] Update documentation if behavior changed
```

## Limitations

- The app makes no network requests and saves no drafts. Copy your work before reloading or closing the tab.
- Tasks come from fixed templates. The generator cannot inspect a diff, verify an issue, run your project's checks or submit a PR. Adapt the list to your repository's contribution guidelines.
- The read-only preview covers headings, paragraphs and simple task lists. Links, inline formatting, nested lists and other GitHub Markdown features may look different on GitHub. User-entered Markdown is preserved in the copied text.

## Run the generator tests

With Node.js 18 or newer available, run this command from the project folder.

```sh
node --test generator.test.js
```

The tests use only Node's built-in test runner and assertions. They check the example output, input validation, multiline text, issue formatting, change-type fallback and the unchecked tasks for each template. Node is only needed for tests.
