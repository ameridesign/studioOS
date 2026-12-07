import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, MessageSquare } from "lucide-react";
import { team } from "./TeamPage";
import { useTasks, projectMeta, updateTask } from "../data/studio";
import { projects } from "../data/mockData";
import { parseISO, dueLabel, daysFromToday } from "../lib/dates";
import { PageShell, PageHeader, Panel, Stat, Tag, Avatar, Bar, EmptyState, linkBtn, darkBtn, lightBtn, toast } from "../components/kit";

const TZ_OFFSET: Record<string, number> = { "UTC+3": 3, "UTC+0": 0, "UTC+5": 5, "UTC+1": 1, "UTC+4": 4, "UTC−5": -5 };

function localTime(tz: string) {
  const off = TZ_OFFSET[tz];
  if (off === undefined) return "—";
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + off * 3600000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

export default function MemberPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const tasks = useTasks();
  const m = team.find((x) => x.id === memberId);

  if (!m) {
    return (
      <PageShell>
        <Link to="/team" style={linkBtn}><ArrowLeft size={13} /> Team</Link>
        <EmptyState title="Member not found" body="They may have left the studio." />
      </PageShell>
    );
  }

  const first = m.name.split(" ")[0];
  const mine = tasks.filter((t) => t.owner === first);
  const open = mine.filter((t) => t.status !== "Completed").sort((a, b) => a.due.localeCompare(b.due));
  const thisWeek = open.filter((t) => daysFromToday(parseISO(t.due)) <= 7).length;
  const memberProjects = projects.filter((p) => projectMeta[p.id]?.members.includes(m.id));

  return (
    <PageShell>
      <Link to="/team" style={{ ...linkBtn, marginBottom: 20 }}><ArrowLeft size={13} /> Team</Link>
      <PageHeader
        eyebrow={`${m.role} · ${m.location}`}
        title={m.name}
        subtitle={`Local time ${localTime(m.timezone)} (${m.timezone}) · Focus: ${m.focusArea}`}
        actions={
          <>
            <button style={lightBtn} onClick={() => toast(`Message to ${first} opened in Slack`)}>
              <MessageSquare size={14} /> Message
            </button>
            <button style={darkBtn} onClick={() => navigate(`/tasks?new=1&owner=${encodeURIComponent(first)}`)} disabled={m.status === "On Leave"}>
              <Plus size={14} strokeWidth={2.5} /> Assign task
            </button>
          </>
        }
      />

      {m.status === "On Leave" && (
        <div style={{ background: "#EAEAE8", borderRadius: 14, padding: "12px 16px", fontSize: 13, color: "#3A3A3A", marginBottom: 16 }}>
          {first} is on leave. New tasks should go to someone else until they are back.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" style={{ marginBottom: 16 }}>
        <Stat value={open.length} label="Open tasks" />
        <Stat value={thisWeek} label="Due in the next 7 days" />
        <Stat value={`${m.capacity}%`} label="Capacity booked" />
        <Stat value={memberProjects.length} label="Projects" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-3">
        <Panel title="Open tasks" pad={false} action={<Tag tone="muted">{m.status}</Tag>}>
          {open.length === 0 ? (
            <EmptyState title="Nothing open" body={`${first} has no open tasks.`} />
          ) : (
            open.map((t, i) => {
              const late = daysFromToday(parseISO(t.due)) < 0;
              return (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 20px", borderTop: i ? "1px solid #F4F4F2" : "none" }}>
                  <input
                    type="checkbox"
                    aria-label={`Complete ${t.title}`}
                    onChange={() => { updateTask(t.id, { status: "Completed" }); toast("Task completed", { label: "Undo", onClick: () => updateTask(t.id, { status: t.status }) }); }}
                    style={{ width: 22, height: 22, accentColor: "#1A1A1A", cursor: "pointer" }}
                  />
                  <Link to={`/tasks?task=${t.id}`} style={{ flex: 1, minWidth: 0, textDecoration: "none" }}>
                    <p style={{ fontSize: 13, fontWeight: 500, color: "#1A1A1A", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</p>
                    <p style={{ fontSize: 12, color: "#5A5A5A", margin: "2px 0 0" }}>{t.project} · {t.status}</p>
                  </Link>
                  <span style={{ fontSize: 12, color: late ? "#A33A2A" : "#5A5A5A", fontWeight: late ? 600 : 400, whiteSpace: "nowrap" }}>{dueLabel(parseISO(t.due))}</span>
                </div>
              );
            })
          )}
        </Panel>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Panel title="Capacity">
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#5A5A5A", marginBottom: 8 }}>
              <span>Booked this week</span>
              <span style={{ color: "#1A1A1A", fontWeight: 500 }}>{m.capacity}% of 40 h</span>
            </div>
            <Bar value={m.capacity} strong={m.capacity >= 90} />
            <p style={{ fontSize: 12, color: "#5A5A5A", margin: "10px 0 0" }}>
              {m.capacity >= 90 ? "Fully booked. Check before assigning more." : m.capacity === 0 ? "Not available this week." : `About ${Math.round((40 * (100 - m.capacity)) / 100)} h free this week.`}
            </p>
          </Panel>
          <Panel title="Projects" pad={false}>
            {memberProjects.length === 0 ? (
              <EmptyState title="No projects" />
            ) : (
              memberProjects.map((p, i) => {
                const meta = projectMeta[p.id];
                return (
                  <Link key={p.id} to={`/projects/${p.id}`} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 20px", borderTop: i ? "1px solid #F4F4F2" : "none", textDecoration: "none" }}>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#1A1A1A" }}>{p.name}</span>
                      <span style={{ display: "block", fontSize: 12, color: "#5A5A5A" }}>{meta.lead === m.id ? "Lead" : "Contributor"} · {meta.phase}</span>
                    </span>
                    <Tag tone={meta.health === "On Track" ? "muted" : meta.health === "Delayed" ? "danger" : "neutral"}>{meta.health}</Tag>
                  </Link>
                );
              })
            )}
          </Panel>
          <Panel title="Contact">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar initials={m.initials} shade={m.shade} size={40} />
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: "#1A1A1A", margin: 0 }}>{m.name}</p>
                <p style={{ fontSize: 12, color: "#5A5A5A", margin: "2px 0 0" }}>{first.toLowerCase()}@ameridesign.com</p>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </PageShell>
  );
}
