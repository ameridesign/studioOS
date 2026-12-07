import { useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import type { LayoutContext } from "../components/Layout";
import { recentFiles } from "../data/mockData";
import { useTasks, useInbox, projectMeta, invoices, eur, updateTask } from "../data/studio";
import { parseISO, dueLabel, daysFromToday } from "../lib/dates";
import { PageShell, Panel, Stat, Tag, Bar, EmptyState, linkBtn, toast } from "../components/kit";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomePage() {
  const { projects } = useOutletContext<LayoutContext>();
  const tasks = useTasks();
  const inbox = useInbox();
  const greeting = useMemo(() => getGreeting(), []);
  const today = useMemo(() => new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }), []);

  const open = tasks.filter((t) => t.status !== "Completed");
  const mine = open.filter((t) => t.owner === "Emirkan").sort((a, b) => a.due.localeCompare(b.due));
  const dueWeek = open.filter((t) => daysFromToday(parseISO(t.due)) <= 7);
  const overdueTasks = open.filter((t) => daysFromToday(parseISO(t.due)) < 0);
  const attention = inbox.filter((i) => !i.read).slice(0, 4);
  const overdueInv = invoices.filter((i) => i.status === "Overdue");

  const progressOf = (name: string) => {
    const ts = tasks.filter((t) => t.project === name);
    return ts.length ? Math.round((ts.filter((t) => t.status === "Completed").length / ts.length) * 100) : 0;
  };

  const summary = [
    overdueTasks.length && `${overdueTasks.length} overdue task${overdueTasks.length === 1 ? "" : "s"}`,
    attention.length && `${attention.length} unread in your inbox`,
    overdueInv.length && `${eur(overdueInv.reduce((s, i) => s + i.amount, 0))} overdue from clients`,
  ].filter(Boolean).join(" · ");

  return (
    <PageShell>
      <div style={{ marginBottom: 28 }}>
        <p style={{ fontSize: 12, fontWeight: 500, color: "#6B6B6B", margin: "0 0 4px" }}>{today}</p>
        <h1 style={{ fontSize: "clamp(28px, 7vw, 54px)", fontWeight: 400, color: "#1A1A1A", lineHeight: 1.0, letterSpacing: "-0.025em", margin: "0 0 8px" }}>
          {greeting}, Emirkan
        </h1>
        <p style={{ fontSize: 14, color: "#5A5A5A", margin: 0 }}>{summary || "Nothing urgent today. Good time for deep work."}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" style={{ marginBottom: 16 }}>
        <Link to="/tasks" style={{ textDecoration: "none" }}><Stat value={open.length} label="Open tasks" /></Link>
        <Link to="/tasks" style={{ textDecoration: "none" }}><Stat value={dueWeek.length} label={`Due in 7 days · ${overdueTasks.length} overdue`} /></Link>
        <Link to="/inbox" style={{ textDecoration: "none" }}><Stat value={inbox.filter((i) => !i.read).length} label="Unread in inbox" /></Link>
        <Link to="/clients" style={{ textDecoration: "none" }}><Stat value={eur(invoices.filter((i) => i.status !== "Paid").reduce((s, i) => s + i.amount, 0))} label="Outstanding invoices" /></Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3" style={{ marginBottom: 12 }}>
        <Panel title="Needs your attention" pad={false} action={<Link to="/inbox" style={linkBtn}>Inbox <ArrowRight size={12} /></Link>}>
          {attention.length === 0 ? (
            <EmptyState title="All caught up" body="No unread feedback or approvals." />
          ) : (
            attention.map((i, idx) => (
              <Link key={i.id} to="/inbox" style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 20px", borderTop: idx ? "1px solid #F4F4F2" : "none", textDecoration: "none" }}>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#1A1A1A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.title}</span>
                  <span style={{ display: "block", fontSize: 12, color: "#5A5A5A" }}>{i.from} · {i.when}</span>
                </span>
                <Tag tone={i.kind === "Approval" ? "strong" : "muted"}>{i.kind}</Tag>
              </Link>
            ))
          )}
        </Panel>

        <Panel title="My next tasks" pad={false} action={<Link to="/tasks" style={linkBtn}>All tasks <ArrowRight size={12} /></Link>}>
          {mine.length === 0 ? (
            <EmptyState title="No open tasks" />
          ) : (
            mine.slice(0, 5).map((t, i) => {
              const late = daysFromToday(parseISO(t.due)) < 0;
              return (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 20px", borderTop: i ? "1px solid #F4F4F2" : "none" }}>
                  <input
                    type="checkbox"
                    aria-label={`Complete ${t.title}`}
                    onChange={() => { updateTask(t.id, { status: "Completed" }); toast("Task completed", { label: "Undo", onClick: () => updateTask(t.id, { status: t.status }) }); }}
                    style={{ width: 22, height: 22, accentColor: "#1A1A1A", cursor: "pointer", flexShrink: 0 }}
                  />
                  <Link to={`/tasks?task=${t.id}`} style={{ flex: 1, minWidth: 0, textDecoration: "none" }}>
                    <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#1A1A1A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</span>
                    <span style={{ display: "block", fontSize: 12, color: "#5A5A5A" }}>{t.project}</span>
                  </Link>
                  <span style={{ fontSize: 12, color: late ? "#A33A2A" : "#5A5A5A", fontWeight: late ? 600 : 400, whiteSpace: "nowrap" }}>{dueLabel(parseISO(t.due))}</span>
                </div>
              );
            })
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <Panel title="Projects" pad={false}>
          {projects.map((p, i) => {
            const meta = projectMeta[p.id];
            const pct = progressOf(p.name);
            return (
              <Link key={p.id} to={`/projects/${p.id}`} style={{ display: "block", padding: "12px 20px", borderTop: i ? "1px solid #F4F4F2" : "none", textDecoration: "none" }}>
                <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: "#1A1A1A" }}>{p.name}</span>
                    <span style={{ fontSize: 12, color: "#5A5A5A" }}>{meta ? ` · ${meta.client}` : " · not set up yet"}</span>
                  </span>
                  {meta ? <Tag tone={meta.health === "On Track" ? "muted" : meta.health === "Delayed" ? "danger" : "neutral"}>{meta.health}</Tag> : <span style={{ fontSize: 12, color: "#5A5A5A" }}>{pct}%</span>}
                </span>
                <Bar value={pct} strong />
              </Link>
            );
          })}
        </Panel>

        <Panel title="Recent files" pad={false} action={<Link to="/docs" style={linkBtn}>All docs <ArrowRight size={12} /></Link>}>
          {recentFiles.slice(0, 5).map((f, i) => (
            <Link key={f.id} to={`/files/${f.id}`} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 20px", borderTop: i ? "1px solid #F4F4F2" : "none", textDecoration: "none" }}>
              <span style={{ width: 30, height: 30, borderRadius: 8, background: "#F4F4F2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <FileText size={14} style={{ color: "#5A5A5A" }} />
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#1A1A1A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.filename}</span>
                <span style={{ display: "block", fontSize: 12, color: "#5A5A5A" }}>{f.sharedBy} · {f.size}</span>
              </span>
              <Tag tone="muted">{f.type}</Tag>
            </Link>
          ))}
        </Panel>
      </div>
    </PageShell>
  );
}
