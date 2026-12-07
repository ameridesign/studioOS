import { useParams, Link, useNavigate, useOutletContext } from "react-router-dom";
import { ArrowLeft, Plus, FileText } from "lucide-react";
import type { LayoutContext } from "../components/Layout";
import { docCategories, recentFiles } from "../data/mockData";
import { useTasks, updateTask, projectMeta, clients } from "../data/studio";
import { team } from "./TeamPage";
import { parseISO, fmtLong, dueLabel, daysFromToday } from "../lib/dates";
import { PageShell, PageHeader, Panel, Stat, Tag, Avatar, Bar, EmptyState, linkBtn, darkBtn } from "../components/kit";

const FILE_KEYWORDS: Record<string, string[]> = {
  "atlas-crm": ["atlas", "client-feedback", "client-goals", "onboarding"],
  "studioos-v2": ["studioos", "sprint", "tokens", "button-specs", "qa-"],
  "mobile-app": ["usability", "persona", "interview", "survey"],
  "website-redesign": ["landing", "tone", "microcopy", "color-palette"],
};

const healthTone = { "On Track": "muted", "At Risk": "neutral", Delayed: "danger" } as const;

export default function ProjectPage() {
  const { projectId = "" } = useParams();
  const navigate = useNavigate();
  const { projects } = useOutletContext<LayoutContext>();
  const tasks = useTasks();
  const project = projects.find((p) => p.id === projectId);

  if (!project) {
    return (
      <PageShell>
        <Link to="/" style={linkBtn}><ArrowLeft size={13} /> Home</Link>
        <EmptyState title="Project not found" body="It may have been archived." />
      </PageShell>
    );
  }

  const meta = projectMeta[project.id];
  const pTasks = tasks.filter((t) => t.project === project.name).sort((a, b) => Number(a.status === "Completed") - Number(b.status === "Completed") || a.due.localeCompare(b.due));
  const done = pTasks.filter((t) => t.status === "Completed").length;
  const progress = pTasks.length ? Math.round((done / pTasks.length) * 100) : 0;
  const client = meta ? clients.find((c) => c.name === meta.client) : undefined;
  const members = meta ? team.filter((m) => meta.members.includes(m.id)) : [];
  const keys = FILE_KEYWORDS[project.id] ?? [];
  const allFiles = [...recentFiles, ...docCategories.flatMap((c) => c.recentFiles)];
  const files = allFiles.filter((f, i) => keys.some((k) => f.filename.includes(k)) && allFiles.findIndex((x) => x.filename === f.filename) === i).slice(0, 5);
  const newTask = () => navigate(`/tasks?new=1&project=${encodeURIComponent(project.name)}`);

  if (!meta) {
    return (
      <PageShell>
        <Link to="/" style={{ ...linkBtn, marginBottom: 20 }}><ArrowLeft size={13} /> Home</Link>
        <PageHeader eyebrow="New project" title={project.name} subtitle="Set this project up by adding its first task." />
        <Panel>
          <EmptyState
            title="No tasks yet"
            body="Projects come to life once work is planned. Start with the first deliverable."
            action={<button style={darkBtn} onClick={newTask}><Plus size={14} strokeWidth={2.5} /> Add first task</button>}
          />
        </Panel>
      </PageShell>
    );
  }

  const daysLeft = daysFromToday(parseISO(meta.due));
  const hoursPct = Math.round((meta.hoursUsed / meta.hoursBudget) * 100);

  return (
    <PageShell>
      <Link to="/" style={{ ...linkBtn, marginBottom: 20 }}><ArrowLeft size={13} /> Home</Link>
      <PageHeader
        eyebrow={`${meta.client} · ${meta.phase}`}
        title={project.name}
        subtitle={meta.summary}
        actions={
          <>
            <Tag tone={healthTone[meta.health]}>{meta.health}</Tag>
            <button style={darkBtn} onClick={newTask}><Plus size={14} strokeWidth={2.5} /> New Task</button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" style={{ marginBottom: 16 }}>
        <Stat value={`${progress}%`} label={`${done} of ${pTasks.length} tasks done`} />
        <Stat value={pTasks.length - done} label="Open tasks" />
        <Stat value={`${meta.hoursUsed} h`} label={`of ${meta.hoursBudget} h budget (${hoursPct}%)`} />
        <Stat value={daysLeft >= 0 ? daysLeft : `${-daysLeft} late`} label={`Days to deadline · ${fmtLong(parseISO(meta.due))}`} />
      </div>

      {hoursPct >= 85 && (
        <div style={{ background: "#FBEDEA", color: "#A33A2A", borderRadius: 14, padding: "12px 16px", fontSize: 13, marginBottom: 16 }}>
          {hoursPct}% of the hour budget is used with {pTasks.length - done} tasks still open. Talk to {meta.client} about scope or budget.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-3">
        <Panel title="Tasks" pad={false} action={<button style={linkBtn} onClick={newTask}><Plus size={13} /> Add</button>}>
          {pTasks.length === 0 ? (
            <EmptyState title="No tasks yet" />
          ) : (
            pTasks.map((t, i) => {
              const isDone = t.status === "Completed";
              const late = !isDone && daysFromToday(parseISO(t.due)) < 0;
              return (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 20px", borderTop: i ? "1px solid #F4F4F2" : "none" }}>
                  <input
                    type="checkbox"
                    checked={isDone}
                    aria-label={`${isDone ? "Reopen" : "Complete"} ${t.title}`}
                    onChange={() => updateTask(t.id, { status: isDone ? "To Do" : "Completed" })}
                    style={{ width: 22, height: 22, accentColor: "#1A1A1A", cursor: "pointer" }}
                  />
                  <Link to={`/tasks?task=${t.id}`} style={{ flex: 1, minWidth: 0, textDecoration: "none" }}>
                    <p style={{ fontSize: 13, fontWeight: 500, color: isDone ? "#6B6B6B" : "#1A1A1A", textDecoration: isDone ? "line-through" : "none", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</p>
                    <p style={{ fontSize: 12, color: "#5A5A5A", margin: "2px 0 0" }}>{t.owner} · {t.status}</p>
                  </Link>
                  <span style={{ fontSize: 12, color: late ? "#A33A2A" : "#5A5A5A", fontWeight: late ? 600 : 400, whiteSpace: "nowrap" }}>{dueLabel(parseISO(t.due))}</span>
                </div>
              );
            })
          )}
        </Panel>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Panel title="Next milestone">
            <p style={{ fontSize: 14, fontWeight: 500, color: "#1A1A1A", margin: "0 0 10px" }}>{meta.next}</p>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#5A5A5A", marginBottom: 6 }}>
              <span>Progress</span><span>{progress}%</span>
            </div>
            <Bar value={progress} strong />
          </Panel>

          <Panel title="Team" pad={false}>
            {members.map((m, i) => (
              <Link key={m.id} to={`/team/${m.id}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderTop: i ? "1px solid #F4F4F2" : "none", textDecoration: "none" }}>
                <Avatar initials={m.initials} shade={m.shade} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#1A1A1A" }}>{m.name}</span>
                  <span style={{ display: "block", fontSize: 12, color: "#5A5A5A" }}>{meta.lead === m.id ? "Lead" : m.role}</span>
                </span>
                {m.status === "On Leave" && <Tag tone="muted">On leave</Tag>}
              </Link>
            ))}
          </Panel>

          {client && (
            <Panel title="Client" action={<Link to="/clients" style={linkBtn}>Open</Link>}>
              <p style={{ fontSize: 13, fontWeight: 500, color: "#1A1A1A", margin: 0 }}>{client.contact}</p>
              <p style={{ fontSize: 12, color: "#5A5A5A", margin: "2px 0 8px" }}>{client.role}, {client.name}</p>
              <p style={{ fontSize: 12, color: "#3A3A3A", margin: 0, lineHeight: 1.5 }}>{client.note}</p>
            </Panel>
          )}

          <Panel title="Files" pad={false}>
            {files.length === 0 ? (
              <EmptyState title="No files yet" />
            ) : (
              files.map((f, i) => (
                <Link key={f.id} to={`/files/${f.id}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderTop: i ? "1px solid #F4F4F2" : "none", textDecoration: "none" }}>
                  <FileText size={15} style={{ color: "#6B6B6B", flexShrink: 0 }} />
                  <span style={{ flex: 1, minWidth: 0, fontSize: 13, color: "#1A1A1A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.filename}</span>
                  <span style={{ fontSize: 12, color: "#5A5A5A" }}>{f.sharedBy}</span>
                </Link>
              ))
            )}
          </Panel>
        </div>
      </div>
    </PageShell>
  );
}
