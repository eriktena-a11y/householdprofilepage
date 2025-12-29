# Hazel — Household Profile page (prototype)

This repo contains a **self-contained UI prototype** for Hazel’s “Household Profile” page (financial advisor app). It’s intended as a **design + interaction mock**: sticky identity header, tabbed record, human-in-the-loop AI transparency, and an optional activity timeline.

## Run locally

- **Fastest**: open `index.html` in your browser.
- **If your browser blocks local JS modules or fonts**: run a small local server and open the printed URL:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## What’s included

- **Sticky header**: household name, members, AUM, last contact, next meeting, health badge, plus quick actions (Add Note, Create Task, Email, Schedule Meeting, Create Loop Instruction).
- **Tabs**:
  - **Summary**: prompt editor + **Generate**, AI summary cards with **sources** + last generated timestamp.
  - **Meetings**: sub-tabs (Upcoming / Recent / Ignored), meeting items with actions (View details, Add meeting note, Ignore/Unignore).
  - **Emails**: household-centric inbox (search + filters), left list + right thread view, reply composer.
  - **Tasks**: segmented views (To Do / Overdue / Completed / All), filter bar, table columns (title, due, status, priority, assignee, related, source).
  - **Notes**: add note composer, tags/author/timestamp, searchable list, linking placeholder.
  - **Loop**: prompt editor + **Generate Suggestions**, suggestions feed (rationale, urgency, confidence, action type) with **Snooze/Dismiss**, **approval-required draft email** modal, Instruction Builder (time/condition/event rules), and an **audit log** of accepted actions.
- **Optional Activity Timeline**: toggle from the top bar to show a chronological feed of emails, meetings, notes, tasks, and Loop actions.

## Files

- `index.html`: page layout + UI structure
- `styles.css`: clean modern SaaS styling system
- `app.js`: mock data + interactions (tabs, filters, generation, audit/timeline updates)