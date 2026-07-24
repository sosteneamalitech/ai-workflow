# TaskFlow Documentation

**Version:** 1.0
**Last updated:** July 20, 2026

> **Note:** TaskFlow is a fictional product created for documentation purposes. Any resemblance to real task management tools, companies, or APIs is coincidental. The endpoints, workflows, and error codes below are illustrative examples of good documentation practice, not a live service.

---

## What is TaskFlow?

TaskFlow is a web-based task and project management application designed for individuals and teams who need a straightforward way to plan, track, and collaborate on work. It combines the flexibility of a to-do list with the structure of a full project management tool.

**Core capabilities include:**

- **Flexible organization** — work is structured into Workspaces → Projects → Tasks (with optional Subtasks), so teams can go from a single personal to-do list to a multi-project company workspace without switching tools.
- **Multiple views** — the same tasks can be viewed as a **List**, a drag-and-drop **Board (Kanban)**, or a **Calendar**, depending on how you like to work.
- **Team collaboration** — assign tasks, leave comments with `@mentions`, and get notified when something needs your attention.
- **Powerful filtering & search** — quickly find tasks by assignee, tag, priority, or due date.
- **Developer-friendly API** — a full REST API and webhook system let teams integrate TaskFlow into their own tools and workflows, or build custom automations on top of it.

TaskFlow is aimed at small-to-medium teams (as well as individuals) who want something more structured than a plain checklist app, but without the complexity and setup overhead of heavier enterprise project management suites.

This documentation is split into three parts:

1. **Getting Started Guide** — for end users, covering the app's core features.
2. **API Reference** — for developers integrating with TaskFlow programmatically.
3. **Troubleshooting & FAQ** — answers to common issues and questions.

---

## Table of Contents

1. [What is TaskFlow?](#what-is-taskflow)
2. [Glossary](#glossary)
3. [Getting Started Guide](#getting-started-guide)
4. [API Reference](#api-reference)
5. [Troubleshooting & FAQ](#troubleshooting--faq)
6. [Changelog](#changelog)

---

## Glossary

| Term | Definition |
|---|---|
| **Workspace** | The top-level account container for a team or individual. Holds all projects, members, and settings. |
| **Project** | A collection of related tasks, viewable as a List, Board, or Calendar. |
| **Task** | A single unit of work within a project. Can have a due date, assignee, priority, tags, and subtasks. |
| **Subtask** | A smaller step nested under a parent task; contributes to the parent's progress count. |
| **View** | The way a project's tasks are displayed: List, Board (Kanban), or Calendar. |
| **Role** | A member's permission level in a workspace: `owner`, `admin`, `member`, or `guest`. |
| **Webhook** | An HTTP callback TaskFlow sends to your server when an event (e.g., a task being completed) occurs. |
| **API Key** | A secret token used to authenticate requests to the TaskFlow API, scoped to one workspace. |

---

# Getting Started Guide

Welcome to TaskFlow! This guide walks you through everything you need to know to start managing your tasks and projects effectively.

## 1. Creating Your Account

1. Go to the TaskFlow sign-up page.
2. Enter your email address and choose a password (minimum 8 characters, including one number).
3. Verify your email by clicking the link sent to your inbox.
4. Log in and complete your profile (name, avatar, timezone).

> **Tip:** Set your timezone correctly during setup — due dates and reminders are calculated based on this setting.

## 2. Understanding the Workspace

TaskFlow organizes your work into three levels:

| Level | Description |
|---|---|
| **Workspace** | The top-level container for your team or personal account. |
| **Project** | A collection of related tasks (e.g., "Website Redesign"). |
| **Task** | An individual unit of work, which can have subtasks, due dates, and assignees. |

## 3. Creating a Project

1. Click **+ New Project** on the left sidebar.
2. Give your project a name and (optional) description.
3. Choose a view: **List**, **Board (Kanban)**, or **Calendar**.
4. Click **Create**.

## 4. Creating and Managing Tasks

### Creating a task
- Click **+ Add Task** within any project.
- Fill in:
  - **Title** (required)
  - **Description** (optional)
  - **Due date**
  - **Assignee**
  - **Priority** (Low / Medium / High / Urgent)
  - **Tags**

### Editing a task
Click on any task to open its detail panel. Changes save automatically.

### Marking a task complete
Click the checkbox next to the task title, or drag it to the "Done" column in Board view.

### Subtasks
Open a task and click **+ Add Subtask** to break work into smaller steps. Subtask progress is shown as a fraction (e.g., 2/5) on the parent task.

## 5. Collaborating with Your Team

- **Invite members:** Go to *Workspace Settings → Members → Invite*, then enter email addresses.
- **Assign tasks:** Use the assignee dropdown on any task.
- **Comments:** Use the comment field in the task detail panel to discuss specifics. Mention teammates with `@name` to notify them.
- **Notifications:** Configure email and in-app notifications under *Settings → Notifications*.

## 6. Views and Filters

- **List view:** A simple, sortable table of tasks.
- **Board view:** Drag-and-drop kanban columns (e.g., To Do, In Progress, Done).
- **Calendar view:** Tasks displayed by due date.
- **Filters:** Filter by assignee, priority, tag, or due date using the filter bar above any view.

## 7. Search

Use the search bar at the top of the app to find tasks, projects, or comments by keyword. Use `assignee:` or `tag:` prefixes for advanced search (e.g., `assignee:jordan tag:design`).

## 8. Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `T` | Create new task |
| `/` | Focus search bar |
| `E` | Edit selected task |
| `C` | Mark task complete |
| `Esc` | Close current panel |

## 9. Mobile Access

TaskFlow is available as a responsive web app on mobile browsers. A dedicated mobile app is on the roadmap but not yet released.

---

# API Reference

The TaskFlow API allows developers to programmatically manage workspaces, projects, and tasks. All endpoints are RESTful and return JSON.

## Base URL

```
https://api.taskflow.app/v1
```

## Authentication

TaskFlow uses Bearer token authentication via API keys.

```
Authorization: Bearer <YOUR_API_KEY>
```

Generate an API key from *Workspace Settings → Developer → API Keys*. Keys are scoped to the workspace they were created in.

> **Security note:** Never expose API keys in client-side code. Use a backend proxy for browser-based integrations.

## Quick Start

Here's a minimal example that creates a task using `curl`:

```bash
curl -X POST https://api.taskflow.app/v1/projects/proj_123/tasks \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Draft Q3 report",
    "priority": "high",
    "due_date": "2026-08-15"
  }'
```

A successful call returns `201 Created` along with the new task object, including its generated `id`.

## Pagination

List endpoints (e.g., `GET /projects`, `GET /projects/{id}/tasks`) are paginated by default.

| Param | Type | Default | Notes |
|---|---|---|---|
| `page` | integer | `1` | Page number, 1-indexed |
| `per_page` | integer | `25` | Max `100` |

Paginated responses include a `meta.pagination` block:

```json
{
  "data": [ ... ],
  "meta": {
    "pagination": {
      "page": 1,
      "per_page": 25,
      "total_pages": 4,
      "total_count": 87
    }
  }
}
```

## Rate Limits

| Plan | Requests / minute |
|---|---|
| Free | 60 |
| Team | 300 |
| Enterprise | 1200 |

Exceeding the limit returns `429 Too Many Requests` with a `Retry-After` header (seconds).

## Common Response Format

```json
{
  "data": { ... },
  "meta": {
    "request_id": "req_8f3a...",
    "timestamp": "2026-07-20T10:15:00Z"
  }
}
```

Errors follow this shape:

```json
{
  "error": {
    "code": "task_not_found",
    "message": "No task exists with the given ID.",
    "status": 404
  }
}
```

---

## Endpoints

### Projects

#### List projects
```
GET /projects
```
**Query params:** `page`, `per_page` (max 100), `archived` (bool)

**Response 200:**
```json
{
  "data": [
    {
      "id": "proj_123",
      "name": "Website Redesign",
      "view": "board",
      "created_at": "2026-06-01T09:00:00Z"
    }
  ]
}
```

#### Create a project
```
POST /projects
```
**Body:**
```json
{
  "name": "Q3 Marketing Plan",
  "description": "Campaigns and content for Q3",
  "view": "list"
}
```
**Response:** `201 Created` with the new project object.

#### Get a project
```
GET /projects/{project_id}
```

#### Update a project
```
PATCH /projects/{project_id}
```
**Body:** any subset of `name`, `description`, `view`, `archived`.

#### Delete a project
```
DELETE /projects/{project_id}
```
**Response:** `204 No Content`.

---

### Tasks

#### List tasks in a project
```
GET /projects/{project_id}/tasks
```
**Query params:** `assignee_id`, `priority`, `status`, `due_before`, `due_after`, `tag`

#### Create a task
```
POST /projects/{project_id}/tasks
```
**Body:**
```json
{
  "title": "Design homepage mockup",
  "description": "Include mobile and desktop layouts",
  "assignee_id": "user_45",
  "due_date": "2026-08-01",
  "priority": "high",
  "tags": ["design", "homepage"]
}
```
**Response:** `201 Created` with the new task object.

#### Get a task
```
GET /tasks/{task_id}
```

#### Update a task
```
PATCH /tasks/{task_id}
```
**Body:** any subset of task fields, including `"status": "done"`.

#### Delete a task
```
DELETE /tasks/{task_id}
```
**Response:** `204 No Content`.

#### Add a subtask
```
POST /tasks/{task_id}/subtasks
```
**Body:**
```json
{ "title": "Export final assets" }
```

#### Add a comment
```
POST /tasks/{task_id}/comments
```
**Body:**
```json
{ "body": "Looks good, @jordan can you review?" }
```

---

### Users & Workspace

#### Get current user
```
GET /me
```

#### List workspace members
```
GET /workspace/members
```

#### Invite a member
```
POST /workspace/members
```
**Body:**
```json
{ "email": "new.member@company.com", "role": "member" }
```
Roles: `owner`, `admin`, `member`, `guest`.

---

### Webhooks

TaskFlow can notify your application of events in real time.

```
POST /webhooks
```
**Body:**
```json
{
  "url": "https://yourapp.com/webhooks/taskflow",
  "events": ["task.created", "task.completed", "task.updated"]
}
```

**Supported events:** `task.created`, `task.updated`, `task.completed`, `task.deleted`, `project.created`, `comment.created`

**Payload example:**
```json
{
  "event": "task.completed",
  "data": {
    "task_id": "task_789",
    "project_id": "proj_123",
    "completed_by": "user_45",
    "completed_at": "2026-07-20T14:22:00Z"
  }
}
```

Webhook requests are signed with an `X-TaskFlow-Signature` header (HMAC-SHA256) so you can verify authenticity.

---

## Error Codes

| Code | HTTP Status | Meaning |
|---|---|---|
| `unauthorized` | 401 | Missing or invalid API key |
| `forbidden` | 403 | Valid key but insufficient permissions |
| `task_not_found` | 404 | Task ID doesn't exist or isn't in your workspace |
| `project_not_found` | 404 | Project ID doesn't exist |
| `validation_error` | 422 | Request body failed validation |
| `rate_limited` | 429 | Too many requests |
| `internal_error` | 500 | Something went wrong on TaskFlow's end |

---

# Troubleshooting & FAQ

## Account & Login

**Q: I didn't receive my verification email.**
A: Check your spam folder first. Verification emails are sent from `no-reply@taskflow.app`. If it's been more than 10 minutes, use the **Resend verification email** link on the login page.

**Q: I forgot my password.**
A: Click **Forgot password** on the login screen. Reset links expire after 30 minutes for security.

**Q: Why am I logged out unexpectedly?**
A: Sessions expire after 14 days of inactivity, or immediately if you change your password from another device.

## Tasks & Projects

**Q: My task disappeared from the board view.**
A: Check your active filters — a filter (assignee, tag, or priority) may be hiding it. Click **Clear Filters** above the board to confirm. Also check whether the task was accidentally marked "Archived."

**Q: I can't drag tasks between columns on the board.**
A: This usually happens in Safari when browser extensions block drag events. Try disabling ad blockers for the TaskFlow domain, or use Chrome/Firefox as a workaround.

**Q: Subtask progress isn't updating on the parent task.**
A: Progress recalculates on page refresh. If it's still incorrect after refreshing, verify the subtask's status was actually saved (an unsaved edit shows a small orange dot on the task icon).

**Q: Can I recover a deleted task?**
A: Deleted tasks are recoverable from *Project → Trash* for 30 days. After that, deletion is permanent.

## Notifications

**Q: I'm not getting email notifications.**
A: Check *Settings → Notifications* to confirm email alerts are enabled. Also check that `notifications@taskflow.app` isn't being filtered by your email provider.

**Q: I'm getting too many notifications.**
A: Go to *Settings → Notifications* and switch from "All activity" to "Mentions and assignments only."

## API Issues

**Q: I'm getting a `401 unauthorized` error.**
A: Confirm your API key hasn't been revoked and is passed correctly as `Authorization: Bearer <key>`. Keys copied with extra whitespace are a common cause.

**Q: I'm getting `429 Too Many Requests`.**
A: You've exceeded your plan's rate limit. Check the `Retry-After` header and implement exponential backoff. Consider batching requests or upgrading your plan.

**Q: My webhook isn't firing.**
A: Confirm your endpoint returns a `2xx` response within 5 seconds — TaskFlow disables webhooks after 10 consecutive failures. Check *Workspace Settings → Developer → Webhooks* for delivery logs and error details.

**Q: Dates in the API look wrong.**
A: All API timestamps are in UTC (ISO 8601). Convert to the user's local timezone on the client side; don't rely on the workspace timezone setting for API responses.

## General Performance

**Q: TaskFlow feels slow with large projects.**
A: Projects with more than ~2,000 tasks may load slower in Board view. Switch to List view with filters applied, or split the project into smaller sub-projects.

**Q: Search isn't returning results I expect.**
A: Search indexes update within a few seconds of changes. If you just created a task, wait briefly and search again. Also confirm you're searching within the correct workspace if you belong to multiple.

---

## Still Need Help?

If your issue isn't covered here, contact support at **support@taskflow.app** or check the status page at **status.taskflow.app** for ongoing incidents.

---

# Changelog

| Version | Date | Notes |
|---|---|---|
| 1.0 | July 20, 2026 | Initial consolidated release — merged scattered developer notes, Slack threads, and wiki pages into a single reference covering end-user guide, API reference, and troubleshooting. |

---

*TaskFlow is a fictional product. This documentation was written as a sample technical writing exercise and does not describe a real, deployed application.*