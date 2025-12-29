/* Hazel Household Profile — lightweight prototype (no build step). */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function fmtDate(iso) {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).formatToParts(d);
  const m = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const y = parts.find((p) => p.type === "year")?.value ?? "";
  return `${m} ${day}, ${y}`;
}

function fmtDateTime(iso) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

function nowStamp() {
  const d = new Date();
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

function pill(text, variant = "neutral") {
  return `<span class="pill pill--${variant}">${escapeHtml(text)}</span>`;
}

function badge(text, variant = "good") {
  return `<span class="badge badge--${variant}">${escapeHtml(text)}</span>`;
}

function confidenceBar(conf) {
  const pct = Math.max(0, Math.min(100, Math.round(conf * 100)));
  return `<div class="confidence">
    <div class="muted small">Confidence</div>
    <div class="bar" aria-label="Confidence ${pct}%"><span style="width:${pct}%"></span></div>
    <div class="muted small">${pct}%</div>
  </div>`;
}

const store = {
  activeTab: "summary",
  meetingSubtab: "upcoming",
  taskView: "todo",
  timelineOpen: false,
  selectedEmailId: null,
  summaryGeneratedAt: null,
  loopGeneratedAt: null,
  rules: [
    {
      id: "r1",
      enabled: true,
      type: "time",
      action: "reminder",
      label: "Every 90 days: check in with household if no contact",
    },
  ],
  audit: [],
};

const data = {
  members: [
    { name: "Mina Chen", role: "Primary", email: "mina@example.com" },
    { name: "Arjun Patel", role: "Spouse", email: "arjun@example.com" },
    { name: "Sienna Patel", role: "Dependent", email: "—" },
  ],
  meetings: [
    {
      id: "m1",
      title: "Annual plan review",
      when: "2026-01-12T16:00:00.000Z",
      attendees: ["Mina Chen", "Arjun Patel", "Riley S."],
      location: "Zoom",
      tags: ["planning", "tax", "estate"],
      ignored: false,
      kind: "upcoming",
    },
    {
      id: "m2",
      title: "Portfolio update + year-end actions",
      when: "2025-12-05T18:30:00.000Z",
      attendees: ["Mina Chen", "Riley S."],
      location: "Phone",
      tags: ["investments", "TLH"],
      ignored: false,
      kind: "recent",
    },
    {
      id: "m3",
      title: "School 529 options (intro)",
      when: "2025-10-02T16:00:00.000Z",
      attendees: ["Arjun Patel", "Riley S."],
      location: "Office",
      tags: ["529", "education"],
      ignored: true,
      kind: "recent",
    },
  ],
  emails: [
    {
      id: "e1",
      subject: "Docs for beneficiary update",
      from: "Mina Chen",
      to: ["Riley S."],
      date: "2025-11-22T15:12:00.000Z",
      unread: true,
      actionNeeded: true,
      tags: ["estate", "action needed"],
      thread: [
        {
          from: "Mina Chen",
          at: "2025-11-22T15:12:00.000Z",
          body:
            "Hi Riley — attaching the beneficiary forms. Can you confirm receipt and next steps?\n\nAlso, we’d like to make sure everything is aligned with the trust update.",
        },
        {
          from: "Riley S.",
          at: "2025-11-22T16:03:00.000Z",
          body:
            "Thanks Mina — received. I’ll review and confirm any missing info by Monday.",
        },
      ],
    },
    {
      id: "e2",
      subject: "Roth conversion question (timing)",
      from: "Arjun Patel",
      to: ["Riley S."],
      date: "2025-12-18T19:44:00.000Z",
      unread: false,
      actionNeeded: false,
      tags: ["tax"],
      thread: [
        {
          from: "Arjun Patel",
          at: "2025-12-18T19:44:00.000Z",
          body:
            "Quick question — do we still have time to do a Roth conversion before year end? If so, what amount would you recommend given this year’s income?",
        },
        {
          from: "Riley S.",
          at: "2025-12-19T15:10:00.000Z",
          body:
            "Yes. Let’s confirm final YTD income and marginal bracket, then we can decide an amount. I can send scenarios.",
        },
      ],
    },
    {
      id: "e3",
      subject: "Thank you + meeting follow-up",
      from: "Riley S.",
      to: ["Mina Chen", "Arjun Patel"],
      date: "2025-12-06T14:20:00.000Z",
      unread: false,
      actionNeeded: true,
      tags: ["meeting", "follow-up"],
      thread: [
        {
          from: "Riley S.",
          at: "2025-12-06T14:20:00.000Z",
          body:
            "Thanks for the time yesterday. Next steps: confirm held-away accounts, share updated IPS draft, and schedule the annual review.\n\nI’ll send the IPS by Wednesday.",
        },
      ],
    },
  ],
  tasks: [
    {
      id: "t1",
      title: "Draft IPS update for review",
      due: "2026-01-05",
      status: "To Do",
      priority: "High",
      assignee: "Riley S.",
      related: "Portfolio",
      source: "Email e3",
      tags: ["investments", "planning"],
    },
    {
      id: "t2",
      title: "Verify beneficiary form completeness",
      due: "2025-11-25",
      status: "To Do",
      priority: "High",
      assignee: "Ops Team",
      related: "Estate plan",
      source: "Email e1",
      tags: ["estate"],
    },
    {
      id: "t3",
      title: "Run Roth conversion scenarios",
      due: "2025-12-23",
      status: "Completed",
      priority: "Medium",
      assignee: "Riley S.",
      related: "Tax planning",
      source: "Email e2",
      tags: ["tax"],
    },
    {
      id: "t4",
      title: "Schedule annual review",
      due: "2026-01-08",
      status: "To Do",
      priority: "Medium",
      assignee: "Client Service",
      related: "Meeting",
      source: "Loop suggestion",
      tags: ["meeting"],
    },
    {
      id: "t5",
      title: "Confirm held-away account list",
      due: "2025-12-11",
      status: "To Do",
      priority: "Low",
      assignee: "Client Service",
      related: "Household",
      source: "Email e3",
      tags: ["onboarding"],
    },
  ],
  notes: [
    {
      id: "n1",
      body:
        "Client expressed interest in tax-loss harvesting this quarter; prefers to avoid concentrated positions. Confirm any restricted lists before trades.",
      tags: ["TLH", "investments"],
      author: "Riley S.",
      at: "2025-12-05T19:10:00.000Z",
      links: [{ type: "Meeting", id: "m2" }],
    },
    {
      id: "n2",
      body:
        "Beneficiary update in progress. Mina wants confirmation that trust update is reflected across all accounts.",
      tags: ["estate", "action needed"],
      author: "Ops Team",
      at: "2025-11-22T18:42:00.000Z",
      links: [
        { type: "Email", id: "e1" },
        { type: "Task", id: "t2" },
      ],
    },
  ],
  loopSuggestionsSeed: [
    {
      id: "s1",
      actionType: "Draft email (approval)",
      urgency: "High",
      confidence: 0.82,
      title: "Confirm beneficiary update next steps",
      rationale:
        "Recent thread indicates the household is waiting on confirmation. Closing the loop reduces risk and prevents follow-up churn.",
      sources: ["Email e1", "Note n2"],
      status: "active",
    },
    {
      id: "s2",
      actionType: "Create task",
      urgency: "Medium",
      confidence: 0.74,
      title: "Propose date options for annual review",
      rationale:
        "Next meeting is scheduled, but household prefers multiple options. Suggest 2–3 slots and include agenda aligned to planning/tax/estate.",
      sources: ["Meeting m1", "Email e3"],
      status: "active",
    },
    {
      id: "s3",
      actionType: "Reminder / alert",
      urgency: "Low",
      confidence: 0.62,
      title: "Quarterly check-in if no activity after annual review",
      rationale:
        "Engagement is strong now; a lightweight post-meeting check-in protects continuity and helps surface new needs.",
      sources: ["Health signal", "Meeting m1"],
      status: "active",
    },
    {
      id: "s4",
      actionType: "Create meeting proposal",
      urgency: "Medium",
      confidence: 0.69,
      title: "Send a mid-year planning touchpoint proposal",
      rationale:
        "A mid-year touchpoint can catch tax and benefit changes before they become urgent. Offer a short 30-minute check-in with a clear agenda and 2–3 date options.",
      sources: ["Meeting m1", "Task t1"],
      status: "active",
    },
  ],
  timeline: [
    {
      at: "2025-12-18T19:44:00.000Z",
      type: "Email",
      title: "Roth conversion question (timing)",
      body: "Arjun asked about year-end conversion timing and amount.",
    },
    {
      at: "2025-12-05T18:30:00.000Z",
      type: "Meeting",
      title: "Portfolio update + year-end actions",
      body: "Discussed TLH interest and concentration preferences.",
    },
    {
      at: "2025-11-22T15:12:00.000Z",
      type: "Email",
      title: "Docs for beneficiary update",
      body: "Mina sent beneficiary forms and requested confirmation.",
    },
  ],
};

function addTimelineItem({ type, title, body }) {
  data.timeline.unshift({
    at: new Date().toISOString(),
    type,
    title,
    body,
  });
  renderTimeline();
}

function logAudit(entry) {
  store.audit.unshift({
    at: new Date().toISOString(),
    actor: "Riley S.",
    ...entry,
  });
  renderAudit();
  addTimelineItem({
    type: "Loop",
    title: entry.title,
    body: entry.detail,
  });
}

function renderMembers() {
  $("#membersRow").innerHTML = data.members
    .map((m) => {
      const initials = m.name
        .split(" ")
        .slice(0, 2)
        .map((x) => x[0]?.toUpperCase() ?? "")
        .join("");
      return `<div class="avatar" title="${escapeHtml(m.email)}">
        <div class="avatar__circle" aria-hidden="true">${escapeHtml(initials)}</div>
        <div>
          <div class="avatar__name">${escapeHtml(m.name)}</div>
          <div class="avatar__sub">${escapeHtml(m.role)}</div>
        </div>
      </div>`;
    })
    .join("");
}

/* Tabs */
function setActiveTab(tab) {
  store.activeTab = tab;
  $$(".tab").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === tab));
  $$(".tab-panel").forEach((p) => p.classList.toggle("is-active", p.id === `tab-${tab}`));
}

function setMeetingSubtab(sub) {
  store.meetingSubtab = sub;
  $$(".subtab").forEach((b) =>
    b.classList.toggle("is-active", b.dataset.subtab === sub),
  );
  renderMeetings();
}

function setTaskView(view) {
  store.taskView = view;
  $$(".seg").forEach((b) => b.classList.toggle("is-active", b.dataset.taskview === view));
  renderTasks();
}

/* Summary */
function summarySources() {
  return [
    { k: "Email", v: "e1 · Beneficiary update thread (Nov 22)" },
    { k: "Meeting", v: "m2 · Year-end actions + TLH (Dec 5)" },
    { k: "Task", v: "t1 · IPS update (due Jan 5)" },
    { k: "Note", v: "n2 · Trust alignment concern (Nov 22)" },
  ];
}

function renderSummaryCards() {
  const cards = [
    {
      title: "Relationship Overview",
      text:
        "Engaged household with clear planning priorities (tax + estate). Mina is the primary point of contact; Arjun drives tax questions. Recent responsiveness is strong, with several actionable follow-ups in flight.",
    },
    {
      title: "Recent Highlights",
      text:
        "Completed Roth scenario work and discussed year-end actions. Household shared beneficiary paperwork and requested confirmation of trust alignment across accounts.",
    },
    {
      title: "Risks / Opportunities",
      text:
        "Risk: beneficiary/trust changes can become stale if not confirmed quickly. Opportunity: reinforce confidence by providing a crisp confirmation checklist and timeline; consider TLH implementation aligned to concentration constraints.",
    },
    {
      title: "Open Items",
      text:
        "Confirm beneficiary forms completeness, publish IPS draft, finalize held-away account list, and schedule the annual review agenda + materials.",
    },
    {
      title: "Recommended Next Steps",
      text:
        "Send a short confirmation email with next steps for beneficiaries/trust. Create a single owner/ETA plan for IPS + held-away list before the annual review. Prepare an agenda that ties tax/estate decisions to the portfolio plan.",
    },
  ];

  $("#summaryCards").innerHTML = cards
    .map((c) => {
      const sources = summarySources()
        .map(
          (s) =>
            `<div class="source-item"><div class="source-item__k">${escapeHtml(
              s.k,
            )}</div><div class="source-item__v">${escapeHtml(s.v)}</div></div>`,
        )
        .join("");
      return `<div class="card summary-card">
        <div class="card__header">
          <div class="card__title">${escapeHtml(c.title)}</div>
          <div class="card__meta muted">AI-generated · Review sources</div>
        </div>
        <div class="card__body">
          <div class="summary-card__text">${escapeHtml(c.text)}</div>
          <details class="sources">
            <summary>Sources (transparent evidence)</summary>
            <div class="source-list">${sources}</div>
          </details>
        </div>
      </div>`;
    })
    .join("");
}

function generateSummary() {
  // Prototype behavior: update timestamp + coverage + render cards.
  store.summaryGeneratedAt = new Date().toISOString();
  $("#summaryLastGenerated").textContent = nowStamp();
  $("#summaryCoverage").textContent = `Coverage: ${data.meetings.length} meetings · ${
    data.emails.length
  } threads · ${data.tasks.length} tasks · ${data.notes.length} notes`;
  renderSummaryCards();
  addTimelineItem({
    type: "Loop",
    title: "Generated household summary",
    body: "Updated AI summary cards with sources and timestamp.",
  });
}

/* Meetings */
function meetingsForSubtab() {
  if (store.meetingSubtab === "ignored") {
    return data.meetings.filter((m) => m.ignored);
  }
  if (store.meetingSubtab === "upcoming") {
    return data.meetings.filter((m) => !m.ignored && m.kind === "upcoming");
  }
  return data.meetings.filter((m) => !m.ignored && m.kind === "recent");
}

function renderMeetings() {
  const meetings = meetingsForSubtab().sort((a, b) => +new Date(b.when) - +new Date(a.when));
  const wrap = $("#meetingsList");
  if (meetings.length === 0) {
    wrap.innerHTML = `<div class="empty">
      <div class="empty__title">No meetings here</div>
      <div class="empty__text">Try another sub-tab or schedule a meeting from the header.</div>
    </div>`;
    return;
  }

  wrap.innerHTML = meetings
    .map((m) => {
      const tags = m.tags.map((t) => pill(t, "muted")).join("");
      const ignoredAction = m.ignored ? "Unignore" : "Ignore";
      const ignoredVariant = m.ignored ? "primary" : "neutral";
      const attendees = m.attendees.map((a) => pill(a, "neutral")).join("");
      return `<div class="item" data-meeting="${escapeHtml(m.id)}">
        <div class="item__top">
          <div>
            <div class="item__title">${escapeHtml(m.title)}</div>
            <div class="item__meta">
              ${pill(fmtDateTime(m.when), "primary")}
              ${pill(m.location, "neutral")}
              ${tags}
            </div>
            <div class="item__meta">${attendees}</div>
          </div>
          <div class="item__actions">
            <button class="btn btn--ghost" type="button" data-action="view">View details</button>
            <button class="btn btn--outline" type="button" data-action="note">Add meeting note</button>
            <button class="btn btn--soft" type="button" data-action="toggleIgnore" data-variant="${escapeHtml(
              ignoredVariant,
            )}">${escapeHtml(ignoredAction)}</button>
          </div>
        </div>
      </div>`;
    })
    .join("");
}

function onMeetingsClick(e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  const item = e.target.closest("[data-meeting]");
  if (!item) return;
  const id = item.getAttribute("data-meeting");
  const m = data.meetings.find((x) => x.id === id);
  if (!m) return;

  const action = btn.getAttribute("data-action");
  if (action === "toggleIgnore") {
    m.ignored = !m.ignored;
    addTimelineItem({
      type: "Meeting",
      title: `${m.ignored ? "Ignored" : "Unignored"} meeting`,
      body: `${m.title} · ${fmtDateTime(m.when)}`,
    });
    renderMeetings();
    return;
  }
  if (action === "note") {
    $("#newNoteBody").value = `Meeting note (${m.title}): `;
    setActiveTab("notes");
    return;
  }
  if (action === "view") {
    alert(
      `Meeting details (prototype)\n\n${m.title}\n${fmtDateTime(m.when)}\nAttendees: ${m.attendees.join(
        ", ",
      )}\nLocation: ${m.location}\nTags: ${m.tags.join(", ")}`,
    );
  }
}

/* Emails */
function emailMatchesFilters(email) {
  const q = $("#emailSearch").value.trim().toLowerCase();
  const unread = $("#filterUnread").checked;
  const actionNeeded = $("#filterActionNeeded").checked;

  if (unread && !email.unread) return false;
  if (actionNeeded && !email.actionNeeded) return false;

  if (!q) return true;
  const blob = `${email.subject} ${email.from} ${email.tags.join(" ")} ${email.thread
    .map((t) => t.body)
    .join(" ")}`.toLowerCase();
  return blob.includes(q);
}

function renderEmailList() {
  const emails = data.emails
    .filter(emailMatchesFilters)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));

  const list = $("#emailItems");
  if (emails.length === 0) {
    list.innerHTML = `<div class="empty" style="margin:12px;">
      <div class="empty__title">No matching threads</div>
      <div class="empty__text">Try clearing filters or searching for another keyword.</div>
    </div>`;
    return;
  }

  list.innerHTML = emails
    .map((e) => {
      const isActive = store.selectedEmailId === e.id;
      const snippet = (e.thread.at(-1)?.body ?? "").slice(0, 110);
      const badges = [
        e.unread ? pill("Unread", "primary") : "",
        e.actionNeeded ? pill("Action needed", "warn") : "",
        ...e.tags.slice(0, 2).map((t) => pill(t, "muted")),
      ]
        .filter(Boolean)
        .join("");
      return `<div class="email-row ${isActive ? "is-active" : ""}" data-email="${escapeHtml(
        e.id,
      )}">
        <div class="email-row__top">
          <div class="email-row__subject">${escapeHtml(e.subject)}</div>
          <div class="muted small">${escapeHtml(fmtDate(e.date))}</div>
        </div>
        <div class="muted small" style="margin-top:4px;">From ${escapeHtml(e.from)}</div>
        <div class="email-row__snippet">${escapeHtml(snippet)}${snippet.length >= 110 ? "…" : ""}</div>
        <div class="email-row__badges">${badges}</div>
      </div>`;
    })
    .join("");
}

function renderThread() {
  const id = store.selectedEmailId;
  const email = data.emails.find((x) => x.id === id);
  const threadBody = $("#threadBody");
  const composer = $("#replyComposer");

  if (!email) {
    $("#threadSubject").textContent = "Select an email";
    $("#threadMeta").textContent = "—";
    composer.hidden = true;
    threadBody.innerHTML = `<div class="empty">
      <div class="empty__title">No email selected</div>
      <div class="empty__text">Pick a thread on the left to review context and respond.</div>
    </div>`;
    return;
  }

  $("#threadSubject").textContent = email.subject;
  $("#threadMeta").textContent = `From ${email.from} · ${fmtDateTime(email.date)} · Tags: ${
    email.tags.join(", ") || "—"
  }`;

  threadBody.innerHTML = email.thread
    .map(
      (m) => `<div class="message">
        <div class="message__meta">
          <div class="message__from">${escapeHtml(m.from)}</div>
          <div class="muted small">${escapeHtml(fmtDateTime(m.at))}</div>
        </div>
        <div class="message__body">${escapeHtml(m.body)}</div>
      </div>`,
    )
    .join("");

  composer.hidden = false;
}

function selectEmail(id) {
  store.selectedEmailId = id;
  renderEmailList();
  renderThread();
}

function markThreadRead() {
  const email = data.emails.find((x) => x.id === store.selectedEmailId);
  if (!email) return;
  email.unread = false;
  renderEmailList();
  addTimelineItem({
    type: "Email",
    title: "Marked email thread read",
    body: email.subject,
  });
}

function sendReply() {
  const email = data.emails.find((x) => x.id === store.selectedEmailId);
  if (!email) return;
  const body = $("#replyBody").value.trim();
  if (!body) return;
  email.thread.push({ from: "Riley S.", at: new Date().toISOString(), body });
  $("#replyBody").value = "";
  email.unread = false;
  email.actionNeeded = false;
  renderThread();
  renderEmailList();
  addTimelineItem({
    type: "Email",
    title: "Sent reply",
    body: `Re: ${email.subject}`,
  });
}

/* Tasks */
function isOverdue(task) {
  if (task.status === "Completed") return false;
  const due = new Date(`${task.due}T23:59:59.999Z`);
  return due < new Date();
}

function currentTaskFilters() {
  return {
    priority: $("#taskFilterPriority").value,
    assignee: $("#taskFilterAssignee").value,
    dueFrom: $("#taskDueFrom").value,
    dueTo: $("#taskDueTo").value,
    tags: $("#taskFilterTags").value
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  };
}

function tasksForView(tasks) {
  if (store.taskView === "overdue") return tasks.filter(isOverdue);
  if (store.taskView === "completed") return tasks.filter((t) => t.status === "Completed");
  if (store.taskView === "todo") return tasks.filter((t) => t.status !== "Completed" && !isOverdue(t));
  return tasks;
}

function applyTaskFilters(tasks) {
  const f = currentTaskFilters();
  return tasks.filter((t) => {
    if (f.priority && t.priority !== f.priority) return false;
    if (f.assignee && t.assignee !== f.assignee) return false;
    if (f.dueFrom && t.due < f.dueFrom) return false;
    if (f.dueTo && t.due > f.dueTo) return false;
    if (f.tags.length) {
      const tTags = t.tags.map((x) => x.toLowerCase());
      for (const tag of f.tags) {
        if (!tTags.some((x) => x.includes(tag))) return false;
      }
    }
    return true;
  });
}

function renderTasks() {
  let tasks = [...data.tasks];
  tasks = tasksForView(tasks);
  tasks = applyTaskFilters(tasks);
  tasks.sort((a, b) => (a.due > b.due ? 1 : -1));

  const tbody = $("#tasksTbody");
  if (tasks.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty">
      <div class="empty__title">No tasks match your filters</div>
      <div class="empty__text">Clear filters or switch views (To Do / Overdue / Completed / All).</div>
    </div></td></tr>`;
    $("#tasksCount").textContent = "";
    return;
  }

  tbody.innerHTML = tasks
    .map((t) => {
      const overdue = isOverdue(t);
      const status = overdue ? badge("Overdue", "bad") : badge(t.status, t.status === "Completed" ? "good" : "warn");
      const pri = t.priority === "High" ? pill("High", "warn") : t.priority === "Medium" ? pill("Medium", "primary") : pill("Low", "muted");
      return `<tr>
        <td><strong>${escapeHtml(t.title)}</strong><div class="muted small" style="margin-top:4px;">${escapeHtml(
          t.tags.join(", "),
        )}</div></td>
        <td>${escapeHtml(t.due)}</td>
        <td>${status}</td>
        <td>${pri}</td>
        <td>${escapeHtml(t.assignee)}</td>
        <td>${escapeHtml(t.related)}</td>
        <td><span class="muted">${escapeHtml(t.source)}</span></td>
      </tr>`;
    })
    .join("");

  $("#tasksCount").textContent = `${tasks.length} task${tasks.length === 1 ? "" : "s"} shown`;
}

function populateAssignees() {
  const select = $("#taskFilterAssignee");
  const assignees = Array.from(new Set(data.tasks.map((t) => t.assignee))).sort();
  select.innerHTML = `<option value="">All</option>${assignees
    .map((a) => `<option value="${escapeHtml(a)}">${escapeHtml(a)}</option>`)
    .join("")}`;
}

/* Notes */
function noteMatches(n) {
  const q = $("#noteSearch").value.trim().toLowerCase();
  if (!q) return true;
  const blob = `${n.body} ${n.author} ${n.tags.join(" ")} ${n.links
    .map((l) => `${l.type} ${l.id}`)
    .join(" ")}`.toLowerCase();
  return blob.includes(q);
}

function renderNotes() {
  const notes = data.notes
    .filter(noteMatches)
    .sort((a, b) => +new Date(b.at) - +new Date(a.at));
  const wrap = $("#notesList");
  $("#notesCount").textContent = `${notes.length} note${notes.length === 1 ? "" : "s"}`;
  if (notes.length === 0) {
    wrap.innerHTML = `<div class="empty">
      <div class="empty__title">No notes found</div>
      <div class="empty__text">Try a different keyword/tag, or add a new note above.</div>
    </div>`;
    return;
  }

  wrap.innerHTML = notes
    .map((n) => {
      const tags = n.tags.map((t) => pill(t, "muted")).join("");
      const links = (n.links ?? [])
        .map((l) => pill(`${l.type} ${l.id}`, "primary"))
        .join("");
      return `<div class="item">
        <div class="item__top">
          <div>
            <div class="item__title">${escapeHtml(n.author)} · <span class="muted small">${escapeHtml(
              fmtDateTime(n.at),
            )}</span></div>
            <div class="summary-card__text" style="margin-top:8px;">${escapeHtml(n.body)}</div>
            <div class="link-row">${tags}${links}</div>
          </div>
          <div class="item__actions">
            <button class="btn btn--ghost" type="button" data-note="${escapeHtml(n.id)}" data-action="link">
              Link…
            </button>
          </div>
        </div>
      </div>`;
    })
    .join("");
}

function addNote() {
  const body = $("#newNoteBody").value.trim();
  if (!body) return;
  const tags = $("#newNoteTags")
    .value.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const n = {
    id: `n${Math.floor(Math.random() * 9000) + 1000}`,
    body,
    tags,
    author: "Riley S.",
    at: new Date().toISOString(),
    links: [],
  };
  data.notes.unshift(n);
  $("#newNoteBody").value = "";
  $("#newNoteTags").value = "";
  renderNotes();
  addTimelineItem({ type: "Note", title: "Added note", body: body.slice(0, 120) });
}

function onNotesClick(e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.getAttribute("data-action") !== "link") return;
  alert("Linking (prototype)\n\nIn a real app, this would open a picker to link this note to a task, email, or meeting.");
}

/* Loop */
function loopCoverageText() {
  const recentEmails = data.emails.filter((e) => new Date(e.date) > new Date("2025-11-01")).length;
  const recentMeetings = data.meetings.filter((m) => new Date(m.when) > new Date("2025-10-01")).length;
  return `Coverage: ${recentMeetings} recent meetings · ${recentEmails} recent threads · ${data.tasks.length} tasks`;
}

let loopSuggestions = [];

function urgencyVariant(u) {
  if (u === "High") return "warn";
  if (u === "Medium") return "primary";
  return "muted";
}

function renderLoopSuggestions() {
  const wrap = $("#loopSuggestions");
  const active = loopSuggestions.filter((s) => s.status === "active");
  if (active.length === 0) {
    wrap.innerHTML = `<div class="empty">
      <div class="empty__title">No active suggestions</div>
      <div class="empty__text">Generate suggestions, or review the audit log below.</div>
    </div>`;
    return;
  }

  wrap.innerHTML = active
    .map((s) => {
      const src = s.sources.map((x) => pill(x, "muted")).join("");
      return `<div class="item" data-suggestion="${escapeHtml(s.id)}">
        <div class="item__top">
          <div>
            <div class="item__title">${escapeHtml(s.title)}</div>
            <div class="item__meta">
              ${pill(s.actionType, "primary")}
              ${pill(`Urgency: ${s.urgency}`, urgencyVariant(s.urgency))}
            </div>
            <div class="summary-card__text" style="margin-top:8px;">${escapeHtml(s.rationale)}</div>
            ${confidenceBar(s.confidence)}
            <div class="link-row">${src}</div>
          </div>
          <div class="item__actions">
            <button class="btn btn--soft" type="button" data-action="accept">
              Act…
            </button>
            <button class="btn btn--ghost" type="button" data-action="snooze">
              Snooze
            </button>
            <button class="btn btn--outline" type="button" data-action="dismiss">
              Dismiss
            </button>
          </div>
        </div>
      </div>`;
    })
    .join("");
}

function renderAudit() {
  const wrap = $("#auditLog");
  if (store.audit.length === 0) {
    wrap.innerHTML = `<div class="empty">
      <div class="empty__title">No accepted suggestions yet</div>
      <div class="empty__text">Accepted Loop actions will appear here for traceability.</div>
    </div>`;
    return;
  }

  wrap.innerHTML = store.audit
    .map((a) => {
      return `<div class="item">
        <div class="item__top">
          <div>
            <div class="item__title">${escapeHtml(a.title)}</div>
            <div class="item__meta">
              ${pill(a.actionType, "primary")}
              ${pill(`By ${a.actor}`, "neutral")}
              ${pill(fmtDateTime(a.at), "muted")}
            </div>
            <div class="muted small" style="margin-top:8px;">${escapeHtml(a.detail)}</div>
          </div>
        </div>
      </div>`;
    })
    .join("");
}

function renderRules() {
  const wrap = $("#rulesList");
  if (store.rules.length === 0) {
    wrap.innerHTML = `<div class="empty">
      <div class="empty__title">No instructions yet</div>
      <div class="empty__text">Create a time-, condition-, or event-based instruction above.</div>
    </div>`;
    return;
  }
  wrap.innerHTML = store.rules
    .map((r) => {
      return `<div class="item" data-rule="${escapeHtml(r.id)}">
        <div class="item__top">
          <div>
            <div class="item__title">${escapeHtml(r.label)}</div>
            <div class="item__meta">
              ${pill(r.type === "time" ? "Time-based" : r.type === "condition" ? "Condition-based" : "Event-based", "neutral")}
              ${pill(r.action, "primary")}
              ${r.enabled ? badge("Enabled", "good") : badge("Disabled", "bad")}
            </div>
          </div>
          <div class="item__actions">
            <button class="btn btn--ghost" type="button" data-action="toggleRule">
              ${r.enabled ? "Disable" : "Enable"}
            </button>
          </div>
        </div>
      </div>`;
    })
    .join("");
}

function renderRuleFields() {
  const type = $("#ruleType").value;
  const action = $("#ruleAction").value;
  const wrap = $("#ruleFields");

  if (type === "time") {
    wrap.innerHTML = `
      <label class="field">
        <span class="field__label">Schedule</span>
        <select class="select" id="ruleTimeSchedule">
          <option value="30">Every 30 days</option>
          <option value="60">Every 60 days</option>
          <option value="90" selected>Every 90 days</option>
          <option value="180">Every 180 days</option>
        </select>
      </label>
      <label class="field">
        <span class="field__label">Only if</span>
        <select class="select" id="ruleTimeCondition">
          <option value="noContact90">No contact in the last period</option>
          <option value="noOpenItems">No open items tracked</option>
        </select>
      </label>
      <label class="field">
        <span class="field__label">Message</span>
        <input class="input" id="ruleMessage" type="text" value="Check in with the household and confirm any new priorities." />
      </label>`;
    return;
  }

  if (type === "condition") {
    wrap.innerHTML = `
      <label class="field">
        <span class="field__label">Condition</span>
        <select class="select" id="ruleConditionKey">
          <option value="aumDrop">AUM drops &gt; 8% in 30 days</option>
          <option value="sentimentDown">Email sentiment trends negative</option>
          <option value="overdueHigh">High-priority task becomes overdue</option>
        </select>
      </label>
      <label class="field">
        <span class="field__label">Rationale to show advisor</span>
        <input class="input" id="ruleConditionRationale" type="text" value="Flag change early to avoid surprise and align on plan." />
      </label>`;
    return;
  }

  // event
  wrap.innerHTML = `
    <label class="field">
      <span class="field__label">Event</span>
      <select class="select" id="ruleEventKey">
        <option value="meetingNoShow">Client no-shows a meeting</option>
        <option value="emailNoReply">No reply to an advisor email in 5 business days</option>
        <option value="docReceived">New document received (e.g., beneficiary forms)</option>
      </select>
    </label>
    <label class="field">
      <span class="field__label">Default action details</span>
      <input class="input" id="ruleEventDetail" type="text" value="${
        action === "draftEmail"
          ? "Draft a short follow-up email and request approval."
          : action === "meeting"
            ? "Create a meeting proposal with 2–3 options."
            : action === "task"
              ? "Create an internal follow-up task."
              : "Create a reminder for the assigned owner."
      }" />
    </label>`;
}

function createRule() {
  const type = $("#ruleType").value;
  const action = $("#ruleAction").value;
  let label = "";
  if (type === "time") {
    const days = $("#ruleTimeSchedule").value;
    const onlyIf = $("#ruleTimeCondition").value;
    label = `Every ${days} days: ${onlyIf === "noContact90" ? "check in if no contact" : "check in if no open items"}`;
  } else if (type === "condition") {
    const key = $("#ruleConditionKey").value;
    label = `When ${key === "aumDrop" ? "AUM drops > 8% (30d)" : key === "sentimentDown" ? "sentiment trends negative" : "high-priority task overdue"}: propose ${action}`;
  } else {
    const key = $("#ruleEventKey").value;
    label = `On ${key === "meetingNoShow" ? "meeting no-show" : key === "emailNoReply" ? "no-reply to advisor email" : "document received"}: propose ${action}`;
  }

  store.rules.unshift({
    id: `r${Math.floor(Math.random() * 9000) + 1000}`,
    enabled: true,
    type,
    action,
    label,
  });
  renderRules();
  addTimelineItem({
    type: "Loop",
    title: "Created Loop instruction",
    body: label,
  });
}

function onRulesClick(e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.getAttribute("data-action") !== "toggleRule") return;
  const item = e.target.closest("[data-rule]");
  if (!item) return;
  const id = item.getAttribute("data-rule");
  const r = store.rules.find((x) => x.id === id);
  if (!r) return;
  r.enabled = !r.enabled;
  renderRules();
  addTimelineItem({
    type: "Loop",
    title: `${r.enabled ? "Enabled" : "Disabled"} instruction`,
    body: r.label,
  });
}

function generateLoop() {
  store.loopGeneratedAt = new Date().toISOString();
  $("#loopCoverage").textContent = loopCoverageText();
  loopSuggestions = data.loopSuggestionsSeed.map((s) => ({ ...s, status: "active" }));
  renderLoopSuggestions();
  addTimelineItem({
    type: "Loop",
    title: "Generated Loop suggestions",
    body: "Created proactive suggestions with rationale, urgency, confidence, and action types.",
  });
}

function dismissSuggestion(id, mode) {
  const s = loopSuggestions.find((x) => x.id === id);
  if (!s) return;
  s.status = mode === "snooze" ? "snoozed" : "dismissed";
  renderLoopSuggestions();
  addTimelineItem({
    type: "Loop",
    title: `${mode === "snooze" ? "Snoozed" : "Dismissed"} suggestion`,
    body: s.title,
  });
}

function acceptSuggestion(id) {
  const s = loopSuggestions.find((x) => x.id === id);
  if (!s) return;

  if (s.actionType.startsWith("Draft email")) {
    openDraftApproval(s);
    return;
  }

  if (s.actionType === "Create task") {
    const newTask = {
      id: `t${Math.floor(Math.random() * 9000) + 1000}`,
      title: s.title,
      due: "2026-01-03",
      status: "To Do",
      priority: s.urgency === "High" ? "High" : s.urgency === "Medium" ? "Medium" : "Low",
      assignee: "Client Service",
      related: "Household",
      source: `Loop ${s.id}`,
      tags: ["loop"],
    };
    data.tasks.unshift(newTask);
    populateAssignees();
    renderTasks();
    logAudit({
      title: "Created task from Loop suggestion",
      actionType: "Create task",
      detail: `${s.title} (source: ${s.sources.join(", ")})`,
    });
    s.status = "accepted";
    renderLoopSuggestions();
    return;
  }

  if (s.actionType === "Create meeting proposal") {
    const proposed = {
      id: `m${Math.floor(Math.random() * 9000) + 1000}`,
      title: `Meeting proposal: ${s.title}`,
      when: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21).toISOString(), // ~3 weeks
      attendees: ["Mina Chen", "Arjun Patel", "Riley S."],
      location: "TBD (proposal)",
      tags: ["proposal", "planning"],
      ignored: false,
      kind: "upcoming",
    };
    data.meetings.unshift(proposed);
    renderMeetings();
    logAudit({
      title: "Created meeting proposal from Loop suggestion",
      actionType: "Create meeting proposal",
      detail: `${proposed.title} (source: ${s.sources.join(", ")})`,
    });
    s.status = "accepted";
    renderLoopSuggestions();
    return;
  }

  if (s.actionType === "Reminder / alert") {
    logAudit({
      title: "Created reminder from Loop suggestion",
      actionType: "Reminder / alert",
      detail: `${s.title} (source: ${s.sources.join(", ")})`,
    });
    s.status = "accepted";
    renderLoopSuggestions();
    return;
  }
}

/* Draft email approval modal */
let pendingDraftSuggestion = null;

function openDraftApproval(suggestion) {
  pendingDraftSuggestion = suggestion;
  $("#draftSubject").value = `Next steps on beneficiary update`;
  $("#draftBody").value =
    "Hi Mina,\n\nThanks again for sending the beneficiary forms. We’ve received them and are reviewing for completeness. Next steps:\n- Confirm any missing fields/signatures\n- Verify each account’s beneficiary designation reflects the updated trust direction\n- Send you a brief confirmation checklist + timing\n\nIf you’d like, we can also review this alongside the annual plan meeting agenda.\n\nBest,\nRiley";
  $("#draftRationale").textContent = suggestion.rationale;
  const modal = $("#modalEmailApproval");
  if (typeof modal.showModal === "function") modal.showModal();
}

function onDraftModalClose(e) {
  const modal = $("#modalEmailApproval");
  // When closed with 'approve', commit the action to audit log.
  if (modal.returnValue === "approve" && pendingDraftSuggestion) {
    const subj = $("#draftSubject").value.trim() || "(no subject)";
    logAudit({
      title: "Approved Loop draft email",
      actionType: "Draft email (approval)",
      detail: `Approved & sent: ${subj}`,
    });
    pendingDraftSuggestion.status = "accepted";
    renderLoopSuggestions();
  }
  pendingDraftSuggestion = null;
}

function onLoopSuggestionsClick(e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  const item = e.target.closest("[data-suggestion]");
  if (!item) return;
  const id = item.getAttribute("data-suggestion");
  const action = btn.getAttribute("data-action");
  if (action === "dismiss") return dismissSuggestion(id, "dismiss");
  if (action === "snooze") return dismissSuggestion(id, "snooze");
  if (action === "accept") return acceptSuggestion(id);
}

/* Timeline */
function renderTimeline() {
  const wrap = $("#timeline");
  const items = [...data.timeline].sort((a, b) => +new Date(b.at) - +new Date(a.at));
  if (items.length === 0) {
    wrap.innerHTML = `<div class="empty">
      <div class="empty__title">No activity yet</div>
      <div class="empty__text">As you add notes, send emails, log meetings, and accept Loop actions, they’ll appear here.</div>
    </div>`;
    return;
  }
  wrap.innerHTML = items
    .map(
      (t) => `<div class="titem">
        <div class="titem__top">
          <div class="titem__title">${escapeHtml(t.title)}</div>
          <div class="titem__type">${escapeHtml(t.type)} · ${escapeHtml(fmtDateTime(t.at))}</div>
        </div>
        <div class="titem__body">${escapeHtml(t.body)}</div>
      </div>`,
    )
    .join("");
}

function setTimelineOpen(open) {
  store.timelineOpen = open;
  $("#shell").classList.toggle("is-timeline-open", open);
}

/* Wire up */
function init() {
  renderMembers();
  populateAssignees();

  // Defaults / empty states
  $("#summaryCoverage").textContent = `Coverage: ${data.meetings.length} meetings · ${data.emails.length} threads · ${data.tasks.length} tasks · ${data.notes.length} notes`;
  $("#loopCoverage").textContent = loopCoverageText();
  renderMeetings();
  renderEmailList();
  renderThread();
  renderTasks();
  renderNotes();
  renderRules();
  renderAudit();
  renderTimeline();

  // Tabs
  $$(".tab").forEach((b) =>
    b.addEventListener("click", () => setActiveTab(b.dataset.tab)),
  );

  // Meetings
  $$(".subtab").forEach((b) =>
    b.addEventListener("click", () => setMeetingSubtab(b.dataset.subtab)),
  );
  $("#meetingsList").addEventListener("click", onMeetingsClick);

  // Emails
  $("#emailItems").addEventListener("click", (e) => {
    const row = e.target.closest("[data-email]");
    if (!row) return;
    selectEmail(row.getAttribute("data-email"));
  });
  $("#emailSearch").addEventListener("input", renderEmailList);
  $("#filterUnread").addEventListener("change", renderEmailList);
  $("#filterActionNeeded").addEventListener("change", renderEmailList);
  $("#btnMarkRead").addEventListener("click", markThreadRead);
  $("#btnDiscardReply").addEventListener("click", () => {
    $("#replyBody").value = "";
  });
  $("#btnSendReply").addEventListener("click", sendReply);
  $("#btnLinkToTask").addEventListener("click", () => {
    alert("Linking (prototype)\n\nIn a real app, this would open a task picker and record a relationship on both objects.");
  });

  // Tasks
  $$(".seg").forEach((b) => b.addEventListener("click", () => setTaskView(b.dataset.taskview)));
  ["taskFilterPriority", "taskFilterAssignee", "taskDueFrom", "taskDueTo", "taskFilterTags"].forEach((id) => {
    $(`#${id}`).addEventListener("input", renderTasks);
    $(`#${id}`).addEventListener("change", renderTasks);
  });
  $("#btnClearTaskFilters").addEventListener("click", () => {
    $("#taskFilterPriority").value = "";
    $("#taskFilterAssignee").value = "";
    $("#taskDueFrom").value = "";
    $("#taskDueTo").value = "";
    $("#taskFilterTags").value = "";
    renderTasks();
  });

  // Notes
  $("#btnAddNote").addEventListener("click", addNote);
  $("#noteSearch").addEventListener("input", renderNotes);
  $("#notesList").addEventListener("click", onNotesClick);

  // Summary
  $("#btnGenSummary").addEventListener("click", generateSummary);

  // Loop
  $("#btnGenLoop").addEventListener("click", generateLoop);
  $("#loopSuggestions").addEventListener("click", onLoopSuggestionsClick);
  $("#ruleType").addEventListener("change", renderRuleFields);
  $("#ruleAction").addEventListener("change", renderRuleFields);
  $("#btnCreateRule").addEventListener("click", createRule);
  $("#rulesList").addEventListener("click", onRulesClick);
  renderRuleFields();
  $("#modalEmailApproval").addEventListener("close", onDraftModalClose);

  // Timeline
  $("#btnToggleTimeline").addEventListener("click", () => setTimelineOpen(!store.timelineOpen));
  $("#btnCloseTimeline").addEventListener("click", () => setTimelineOpen(false));
}

init();

