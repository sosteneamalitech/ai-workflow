const fs = require("fs");
const { localDateString } = require("./lib/dates.js");
const { parseChecklist, renderChecklist } = require("./lib/checklist.js");
const { PERSONA_NAME, pickByDay, MORNING_OPENERS } = require("./lib/persona.js");

module.exports = async ({ github, context, core }) => {
  const settings = JSON.parse(fs.readFileSync("config/settings.json", "utf8"));
  const recurring = JSON.parse(fs.readFileSync("config/recurring-tasks.json", "utf8"));
  const { owner, repo } = context.repo;
  const today = localDateString(settings.timezoneOffsetMinutes);
  const label = settings.labels.daily;

  // 1. Find yesterday's open issue (there should be at most one).
  const openIssues = await github.rest.issues.listForRepo({
    owner, repo, labels: label, state: "open", sort: "created", direction: "desc", per_page: 1
  });

  let rolledOver = [];
  let previousIssueNumber = null;

  if (openIssues.data.length > 0) {
    const prev = openIssues.data[0];
    previousIssueNumber = prev.number;
    const items = parseChecklist(prev.body || "");
    rolledOver = items.filter(i => !i.done);

    // Rollover-streak tracking: count consecutive "(rolled Nx)" markers in text.
    rolledOver = rolledOver.map(i => {
      const m = i.text.match(/^(.*) \(rolled (\d+)x\)$/);
      if (m) {
        const count = parseInt(m[2], 10) + 1;
        return { ...i, text: count >= settings.maxRolloverStreak
          ? `${m[1]} ⚠️ (rolled ${count}x — consider dropping or splitting this)`
          : `${m[1]} (rolled ${count}x)` };
      }
      return { ...i, text: `${i.text} (rolled 1x)` };
    });

    if (settings.closePreviousIssueOnRollover) {
      await github.rest.issues.update({ owner, repo, issue_number: prev.number, state: "closed" });
    }
  }

  // 2. Build today's checklist: recurring tasks + rolled-over tasks.
  const recurringItems = recurring.tasks.map(t => ({ done: false, text: t }));
  const allItems = [...recurringItems, ...rolledOver];
  const checklistMd = renderChecklist(allItems);

  const opener = pickByDay(MORNING_OPENERS, today);
  const historyLine = previousIssueNumber ? `\n\n_Previous day: #${previousIssueNumber}_` : "";
  const rolloverNote = rolledOver.length > 0
    ? `\n\n> ${rolledOver.length} task(s) rolled over from yesterday.`
    : "";

  const body = `**${PERSONA_NAME}:** ${opener}${rolloverNote}\n\n### Tasks\n${checklistMd}${historyLine}`;

  // 3. Idempotency guard: don't create a duplicate for today if one already exists.
  const todayTitle = `Daily Plan — ${today}`;
  const existingToday = await github.rest.issues.listForRepo({
    owner, repo, labels: label, state: "all", per_page: 10
  });
  if (existingToday.data.some(i => i.title === todayTitle)) {
    core.info(`Issue "${todayTitle}" already exists — skipping creation.`);
    return;
  }

  const created = await github.rest.issues.create({
    owner, repo, title: todayTitle, body, labels: [label]
  });

  core.info(`Created issue #${created.data.number}`);
};
