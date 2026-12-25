"use strict";

const byId = (id) => document.getElementById(id);
const details = byId("details");
const fields = ["title", "description", "issue", "type"];
const editor = byId("markdown");
const preview = byId("preview");
const statusMessage = byId("status");
let generatedText;
let generatedFrom;
let statusTimeout;

function notify(message) {
  clearTimeout(statusTimeout);
  statusMessage.textContent = message;
  statusTimeout = setTimeout(() => { statusMessage.textContent = ""; }, 4000);
}

function readFields() {
  return Object.fromEntries(fields.map((name) => [name, byId(name).value]));
}

// Only render the Markdown structures the generator creates. Treat all input as text.
function renderPreview() {
  preview.replaceChildren();
  let list;
  for (const line of editor.value.split("\n")) {
    const task = /^- \[([ xX])\] (.*)$/.exec(line);
    if (task) {
      if (!list) {
        list = document.createElement("ul");
        preview.append(list);
      }
      const item = document.createElement("li");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.disabled = true;
      checkbox.checked = task[1] !== " ";
      checkbox.setAttribute("aria-label", task[2]);
      item.append(checkbox, task[2]);
      list.append(item);
    } else {
      list = null;
      if (!line.trim()) continue;
      const tag = line.startsWith("# ") ? "h2" : line.startsWith("## ") ? "h3" : "p";
      const block = document.createElement(tag);
      block.textContent = line.replace(/^#{1,2} /, "");
      preview.append(block);
    }
  }
}

function updateMeta() {
  const count = (editor.value.match(/^- \[[ xX]\] /gm) || []).length;
  byId("count").textContent = count + (count === 1 ? " checklist item" : " checklist items");
  const stale = fields.some((name) => byId(name).value !== generatedFrom[name]);
  byId("hint").textContent = stale ? "Details changed. Generate to update."
    : editor.hidden ? "Read-only preview" : "Edit directly above";
  byId("copy-button").disabled = !editor.value.trim();
}

function setPreview(show) {
  if (show) renderPreview();
  preview.hidden = !show;
  editor.hidden = show;
  byId("markdown-view").setAttribute("aria-pressed", String(!show));
  byId("preview-view").setAttribute("aria-pressed", String(show));
  updateMeta();
}

function generate() {
  generatedFrom = readFields();
  generatedText = prChecklist.generate(generatedFrom);
  editor.value = generatedText;
  editor.setSelectionRange(0, 0);
  editor.scrollTop = 0;
  setPreview(false);
}

function loadExample() {
  for (const name of fields) {
    byId(name).value = prChecklist.example[name];
    byId(name).setCustomValidity("");
  }
  generate();
}

details.addEventListener("input", (event) => {
  event.target.setCustomValidity("");
  updateMeta();
});

details.addEventListener("submit", (event) => {
  event.preventDefault();
  for (const field of [byId("title"), byId("description")]) {
    if (!field.value.trim()) {
      field.setCustomValidity("Please enter more than just spaces.");
      field.reportValidity();
      return;
    }
  }
  if (editor.value !== generatedText && !confirm("Replace your Markdown edits with a new checklist?")) return;
  generate();
  editor.focus();
  notify("Checklist generated.");
});

byId("example").addEventListener("click", () => {
  const changed = fields.some((name) => byId(name).value !== prChecklist.example[name]);
  if ((changed || editor.value !== generatedText) && !confirm("Replace your details and Markdown with the example?")) return;
  loadExample();
  notify("Example loaded.");
});

byId("copy-button").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(editor.value);
    notify("Markdown copied.");
  } catch {
    setPreview(false);
    editor.focus();
    editor.select();
    notify("Clipboard unavailable. Use Ctrl+C or ⌘C to copy the selection.");
  }
});

editor.addEventListener("input", updateMeta);
byId("preview-view").addEventListener("click", () => setPreview(true));
byId("markdown-view").addEventListener("click", () => setPreview(false));
byId("help-button").addEventListener("click", () => byId("instructions").showModal());

for (const { label, value } of prChecklist.types) {
  byId("type").add(new Option(label, value));
}
loadExample();
