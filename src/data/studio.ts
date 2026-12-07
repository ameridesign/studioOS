// Shared studio data: one source for tasks, projects, clients, invoices and inbox,
// so every page shows the same state. Dates are relative to today.
import { useSyncExternalStore } from "react";
import { inDays, iso, fmtShort, parseISO } from "../lib/dates";

export type Status = "To Do" | "In Progress" | "Review" | "Completed";
export type Priority = "High" | "Medium" | "Low";

export interface Task {
  id: string;
  title: string;
  project: string;
  owner: string;
  due: string; // ISO date
  dueDate: string; // display label
  priority: Priority;
  status: Status;
  description: string;
}

const t = (id: string, title: string, project: string, owner: string, dueIn: number, priority: Priority, status: Status, description: string): Task => {
  const d = inDays(dueIn);
  return { id, title, project, owner, due: iso(d), dueDate: fmtShort(d), priority, status, description };
};

export function makeDue(isoDate: string) {
  return { due: isoDate, dueDate: fmtShort(parseISO(isoDate)) };
}

const seedTasks: Task[] = [
  t("t1", "Finalize Atlas CRM handoff", "Atlas CRM", "Emirkan", 1, "High", "In Progress", "Prepare final design files, annotate all edge cases, and transfer Figma ownership. Ensure all component states are documented and dev notes are complete."),
  t("t2", "Review Studio OS v2 navigation", "Studio OS v2", "Sarah", 3, "High", "Review", "Walk through the updated nav structure with the team, validate mobile breakpoints, and collect feedback on the new sidebar collapse behaviour."),
  t("t3", "Prepare mobile app audit notes", "Mobile App", "Mehdi", 5, "Medium", "To Do", "Document UX findings from the latest round of usability testing. Highlight critical friction points and include annotated screenshots per flow."),
  t("t4", "Update website redesign content", "Website Redesign", "Ahsan", 6, "Medium", "To Do", "Swap placeholder copy for final approved text across all landing sections. Coordinate with the content team for the hero and services blocks."),
  t("t5", "QA docs search states", "Studio OS v2", "Emirkan", 2, "Low", "In Progress", "Verify empty-state, no-results, and loading states in the Docs search flow. Test across viewport widths and log any inconsistencies."),
  t("t6", "Close out Sprint 27 retro actions", "Atlas CRM", "Lina", -2, "Medium", "Completed", "Mark all Sprint 27 retrospective action items as resolved, archive the doc, and update the velocity tracker in the project dashboard."),
  t("t7", "Reply to client feedback round 2", "Atlas CRM", "Emirkan", 0, "High", "To Do", "Answer the open questions from the client's second feedback round and confirm which changes land before handoff."),
  t("t8", "Accessibility pass on checkout flow", "Mobile App", "Mehdi", 8, "High", "To Do", "Check contrast, focus order and touch targets on the five checkout screens. Log issues with severity."),
  t("t9", "Homepage hero variations", "Website Redesign", "Sarah", 4, "Medium", "In Progress", "Three hero directions based on the approved copy deck, for the client review on Thursday."),
  t("t10", "Token audit: spacing and radius", "Studio OS v2", "Sarah", -1, "Medium", "Completed", "Check every component against tokens-v2.json and flag hard-coded values."),
  t("t11", "Plan sprint 28", "Studio OS v2", "Lina", 2, "Medium", "To Do", "Prepare the sprint 28 board based on the retro notes and the research summary."),
  t("t12", "Usability test script", "Mobile App", "Mehdi", 10, "Low", "To Do", "Write tasks and questions for the next round of five moderated sessions."),
];

// ── Tiny store ────────────────────────────────────────────────────────────────

function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next: T | ((v: T) => T)) => {
      value = typeof next === "function" ? (next as (v: T) => T)(value) : next;
      listeners.forEach((l) => l());
    },
    subscribe: (l: () => void) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}

export const taskStore = createStore<Task[]>(seedTasks);
export const useTasks = () => useSyncExternalStore(taskStore.subscribe, taskStore.get);
export const updateTask = (id: string, patch: Partial<Task>) =>
  taskStore.set((ts) => ts.map((x) => (x.id === id ? { ...x, ...patch } : x)));
export const addTask = (task: Task) => taskStore.set((ts) => [task, ...ts]);

// ── Projects ──────────────────────────────────────────────────────────────────

export type Health = "On Track" | "At Risk" | "Delayed";

export interface ProjectMeta {
  client: string;
  phase: string;
  lead: string; // team member id
  members: string[];
  start: string;
  due: string;
  hoursBudget: number;
  hoursUsed: number;
  health: Health;
  summary: string;
  next: string;
}

export const projectMeta: Record<string, ProjectMeta> = {
  "atlas-crm": {
    client: "Atlas Logistics", phase: "Handoff", lead: "ee", members: ["ee", "lk", "ft"],
    start: iso(inDays(-74)), due: iso(inDays(9)), hoursBudget: 320, hoursUsed: 281, health: "At Risk",
    summary: "CRM redesign for Atlas Logistics' sales team: pipeline, account pages and reporting.",
    next: "Client sign-off on the final handoff file",
  },
  "studioos-v2": {
    client: "Internal", phase: "Build", lead: "sm", members: ["sm", "ee", "lk"],
    start: iso(inDays(-40)), due: iso(inDays(31)), hoursBudget: 240, hoursUsed: 118, health: "On Track",
    summary: "Second version of the studio's own workspace: tasks, automations and reporting.",
    next: "Sprint 28 planning",
  },
  "mobile-app": {
    client: "Nordwind Bikes", phase: "Research", lead: "mh", members: ["mh", "sm"],
    start: iso(inDays(-21)), due: iso(inDays(52)), hoursBudget: 180, hoursUsed: 64, health: "On Track",
    summary: "Rental and checkout app for an e-bike sharing service.",
    next: "Usability round with five riders",
  },
  "website-redesign": {
    client: "Halden & Co.", phase: "Design", lead: "ar", members: ["ar", "sm"],
    start: iso(inDays(-30)), due: iso(inDays(14)), hoursBudget: 120, hoursUsed: 97, health: "Delayed",
    summary: "Marketing site for an architecture practice, with case studies and a new hero.",
    next: "Hero review with the client",
  },
};

// ── Clients and invoices ──────────────────────────────────────────────────────

export interface Client {
  id: string;
  name: string;
  contact: string;
  role: string;
  email: string;
  since: string;
  projectIds: string[];
  note: string;
}

export const clients: Client[] = [
  { id: "atlas", name: "Atlas Logistics", contact: "Jana Vogt", role: "Head of Sales Ops", email: "jana.vogt@atlas.example", since: "2025", projectIds: ["atlas-crm"], note: "Prefers weekly written updates on Fridays." },
  { id: "nordwind", name: "Nordwind Bikes", contact: "Tom Berger", role: "Product Lead", email: "tom@nordwind.example", since: "2026", projectIds: ["mobile-app"], note: "Fast feedback, likes clickable prototypes over decks." },
  { id: "halden", name: "Halden & Co.", contact: "Mara Halden", role: "Partner", email: "mara@halden.example", since: "2026", projectIds: ["website-redesign"], note: "Approves design only in live reviews." },
];

export type InvoiceStatus = "Paid" | "Open" | "Overdue";

export interface Invoice {
  id: string;
  clientId: string;
  project: string;
  amount: number;
  issued: string;
  due: string;
  status: InvoiceStatus;
}

export const invoices: Invoice[] = [
  { id: "INV-1042", clientId: "atlas", project: "Atlas CRM", amount: 9600, issued: iso(inDays(-40)), due: iso(inDays(-10)), status: "Paid" },
  { id: "INV-1047", clientId: "atlas", project: "Atlas CRM", amount: 7200, issued: iso(inDays(-12)), due: iso(inDays(-2)), status: "Overdue" },
  { id: "INV-1048", clientId: "halden", project: "Website Redesign", amount: 4800, issued: iso(inDays(-8)), due: iso(inDays(22)), status: "Open" },
  { id: "INV-1049", clientId: "nordwind", project: "Mobile App", amount: 3840, issued: iso(inDays(-3)), due: iso(inDays(27)), status: "Open" },
  { id: "INV-1039", clientId: "halden", project: "Website Redesign", amount: 2400, issued: iso(inDays(-45)), due: iso(inDays(-15)), status: "Paid" },
];

export const eur = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

// ── Inbox ─────────────────────────────────────────────────────────────────────

export type InboxKind = "Feedback" | "Approval" | "Mention" | "Request" | "System";

export interface InboxItem {
  id: string;
  kind: InboxKind;
  from: string;
  project: string;
  title: string;
  body: string;
  when: string;
  read: boolean;
  link: string;
}

const seedInbox: InboxItem[] = [
  { id: "i1", kind: "Feedback", from: "Jana Vogt (Atlas)", project: "Atlas CRM", title: "Feedback round 2 on the pipeline view", body: "Two open questions on the deal stages and the export button. Can we see them before Friday?", when: "35 min ago", read: false, link: "/tasks" },
  { id: "i2", kind: "Approval", from: "Sarah M.", project: "Studio OS v2", title: "Navigation review is ready for your approval", body: "Mobile breakpoints are done. I need a yes or no on the collapsed sidebar.", when: "2 h ago", read: false, link: "/tasks" },
  { id: "i3", kind: "Mention", from: "Mehdi H.", project: "Mobile App", title: "Mentioned you in usability-round-3.pdf", body: "@Emirkan the checkout drop-off is on page 4, worth a look before the audit.", when: "Yesterday", read: false, link: "/docs" },
  { id: "i4", kind: "Request", from: "Mara Halden (Halden & Co.)", project: "Website Redesign", title: "Can we move the hero review to Thursday?", body: "Monday doesn't work on our side anymore.", when: "Yesterday", read: true, link: "/calendar" },
  { id: "i5", kind: "System", from: "Automations", project: "Studio OS v2", title: "Research summary digest failed", body: "The Slack token expired. Reconnect Slack in Settings → Integrations.", when: "2 days ago", read: true, link: "/automations" },
  { id: "i6", kind: "System", from: "Billing", project: "Atlas CRM", title: "Invoice INV-1047 is overdue", body: "€7,200 was due 2 days ago. Send a reminder from Clients.", when: "2 days ago", read: false, link: "/clients" },
];

export const inboxStore = createStore<InboxItem[]>(seedInbox);
export const useInbox = () => useSyncExternalStore(inboxStore.subscribe, inboxStore.get);
