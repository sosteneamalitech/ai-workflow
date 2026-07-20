# Daily Planning System

A zero-external-dependency daily planner built on GitHub Actions and GitHub Issues. No AI, no third-party automation platforms, no databases — state lives in Issues, logic lives in small Node.js scripts run via `actions/github-script`.

## How it works

- **Morning workflow** (`morning-plan.yml`): finds yesterday's open `daily-plan` issue (if any), rolls over unfinished tasks with a `(rolled Nx)` marker, closes the previous issue, and creates today's issue with recurring tasks + rollovers as a checklist.
- **Evening workflow** (`evening-checkin.yml`): finds today's open `daily-plan` issue, computes completion %, and posts a comment with a tone (great/okay/low) based on configured thresholds. If no open issue exists, it creates a labeled `alert` issue instead of failing silently.

Both workflows are stateless between runs — state is derived entirely from GitHub Issues via the standard Issues API (one open `daily-plan` issue at a time).

## One-time setup

1. Ensure Actions are enabled for this repo (Settings → Actions → General).
2. Confirm workflow permissions allow "Read and write" for Issues (Settings → Actions → General → Workflow permissions), OR rely on the explicit `permissions:` block already set in each workflow file.
3. Watch this repository (or at least "Issues") so GitHub emails you on issue creation/comments (Settings → Notifications → Issues → enable email).
4. Edit `config/settings.json`:
   - Set `mentionUsername` to your GitHub username.
   - Set `timezoneOffsetMinutes` to your UTC offset in minutes.
5. Edit `config/recurring-tasks.json` with your default daily tasks.
6. Adjust cron times in both workflow files.

## Scheduling notes

GitHub Actions cron is always UTC. If you're at UTC+2 and want the morning issue at 7:30am local:
- 7:30 local − 2h offset = 5:30 UTC → `cron: "30 5 * * *"`.
- Scheduled jobs can be delayed during high load — build a 15–30 minute buffer into when you expect to see the email.
- `timezoneOffsetMinutes` is a static offset; update it manually if your region observes DST.

## Manual test run

Go to Actions → "Morning Plan" → Run workflow. Then Actions → "Evening Check-in" → Run workflow. Confirm an issue was created and a comment posted.

## Known limitations

- Single user, single repo — no multi-user support.
- One daily plan at a time; if the morning job doesn't run for several days, only the single most recent open issue rolls over — historical gaps aren't backfilled.
- Timezone is a fixed UTC offset, not dynamic DST-aware detection.
- If a task is both a recurring task and a rollover with the same text, it will legitimately appear twice in the checklist (no de-duplication by default).
