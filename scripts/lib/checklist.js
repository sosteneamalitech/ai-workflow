// Parses "- [ ] Task" / "- [x] Task" lines from a markdown body.
function parseChecklist(body) {
  const lines = body.split("\n");
  const items = [];
  for (const line of lines) {
    const match = line.match(/^-\s\[( |x|X)\]\s+(.*)$/);
    if (match) {
      items.push({ done: match[1].toLowerCase() === "x", text: match[2].trim() });
    }
  }
  return items;
}

function renderChecklist(items) {
  return items.map(i => `- [${i.done ? "x" : " "}] ${i.text}`).join("\n");
}

function completionStats(items) {
  const total = items.length;
  const done = items.filter(i => i.done).length;
  const percent = total === 0 ? 100 : Math.round((done / total) * 100);
  return { total, done, percent };
}

module.exports = { parseChecklist, renderChecklist, completionStats };
