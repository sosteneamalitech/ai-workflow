const fs = require("fs");
const { parseChecklist, completionStats } = require("./lib/checklist.js");
const { eveningTone } = require("./lib/persona.js");

module.exports = async ({ github, context, core }) => {
  const settings = JSON.parse(fs.readFileSync("config/settings.json", "utf8"));
  const { owner, repo } = context.repo;
  const label = settings.labels.daily;

  const openIssues = await github.rest.issues.listForRepo({
    owner, repo, labels: label, state: "open", sort: "created", direction: "desc", per_page: 1
  });

  if (openIssues.data.length === 0) {
    core.warning("No open daily-plan issue found for evening check-in. Creating an alert issue.");
    await github.rest.issues.create({
      owner, repo,
      title: "⚠️ Evening check-in found no open daily plan",
      body: "The evening workflow ran but found no open issue labeled `daily-plan`. Check the morning workflow's last run.",
      labels: [label, "alert"]
    });
    return;
  }

  const issue = openIssues.data[0];
  const items = parseChecklist(issue.body || "");
  const { total, done, percent } = completionStats(items);
  const tone = eveningTone(percent, settings.completionThresholds);

  const comment = `@${settings.mentionUsername} ${tone}\n\n` +
    `**Progress:** ${done}/${total} tasks checked (${percent}%).\n\n` +
    `Please check off anything you finished today before tomorrow's plan rolls in the rest. ` +
    `If something's not going to happen, that's fine too — just leave it, and it'll roll over as a lower priority.`;

  await github.rest.issues.createComment({ owner, repo, issue_number: issue.number, body: comment });
  core.info(`Posted evening comment on #${issue.number} (${percent}% complete).`);
};
