import { Link } from "react-router-dom";
import { Pencil } from "lucide-react";
import { team } from "./TeamPage";
import { useTasks, projectMeta, useInbox } from "../data/studio";
import { projects } from "../data/mockData";
import { parseISO, dueLabel, daysFromToday } from "../lib/dates";
import { PageShell, PageHeader, Panel, Stat, Tag, Avatar, Bar, darkBtn, linkBtn, usePersisted, toast } from "../components/kit";

const STATUSES = ["Available", "Focus time", "In meetings", "Away"] as const;
type Presence = (typeof STATUSES)[number];

const SKILLS = ["Product design", "Design systems", "Interaction design", "Prototyping", "UX research", "AI product design"];

export default function ProfilePage() {
  const me = team[0];
  const tasks = useTasks();
  const inbox = useInbox();
  const [presence, setPresence] = usePersisted<Presence>("profile:presence", "Available");
  const [hours, setHours] = usePersisted("profile:hours", { start: "09:00", end: "17:30" });

  const mine = tasks.filter((t) => t.owner === "Emirkan");
  const open = mine.filter((t) => t.status !== "Completed").sort((a, b) => a.due.localeCompare(b.due));
  const doneWeek = mine.filter((t) => t.status === "Completed").length;
  const led = projects.filter((p) => projectMeta[p.id]?.lead === me.id);
  const involved = projects.filter((p) => projectMeta[p.id]?.members.includes(me.id));
  const unread = inbox.filter((i) => !i.read).length;

  return (
    <PageShell>
      <PageHeader
        eyebrow="Profile"
        title={me.name}
        subtitle="Independent product designer · Design systems, interaction design and calm software"
        actions={<Link to="/settings" style={darkBtn}><Pencil size={14} /> Edit profile</Link>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" style={{ marginBottom: 16 }}>
        <Stat value={open.length} label="Open tasks" />
        <Stat value={doneWeek} label="Completed recently" />
        <Stat value={involved.length} label={`Projects · ${led.length} as lead`} />
        <Stat value={unread} label="Unread in inbox" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-3">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Panel title="About">
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
              <Avatar initials={me.initials} shade={me.shade} size={56} />
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 15, fontWeight: 500, color: "#1A1A1A", margin: 0 }}>{me.name}</p>
                <p style={{ fontSize: 13, color: "#5A5A5A", margin: "2px 0 0" }}>emirkan@ameridesign.com</p>
                <p style={{ fontSize: 13, color: "#5A5A5A", margin: "2px 0 0" }}>{me.location} · {me.timezone}</p>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {SKILLS.map((s) => <Tag key={s} tone="muted">{s}</Tag>)}
            </div>
          </Panel>

          <Panel title="Availability">
            <p style={{ fontSize: 12, color: "#5A5A5A", margin: "0 0 8px" }}>Shown to your team next to your name.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 14 }}>
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => { setPresence(s); toast(`Status set to ${s}`); }}
                  aria-pressed={presence === s}
                  style={{
                    height: 40, borderRadius: 10, fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit",
                    border: presence === s ? "1.5px solid #1A1A1A" : "1px solid #E8E8E6",
                    background: presence === s ? "#1A1A1A" : "white", color: presence === s ? "white" : "#3A3A3A",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#3A3A3A", flexWrap: "wrap" }}>
              <span>Working hours</span>
              <input type="time" aria-label="Start of working hours" value={hours.start} onChange={(e) => setHours({ ...hours, start: e.target.value })} style={{ height: 36, border: "1px solid #E8E8E6", borderRadius: 9, padding: "0 8px", fontFamily: "inherit", fontSize: 13 }} />
              <span>to</span>
              <input type="time" aria-label="End of working hours" value={hours.end} onChange={(e) => setHours({ ...hours, end: e.target.value })} style={{ height: 36, border: "1px solid #E8E8E6", borderRadius: 9, padding: "0 8px", fontFamily: "inherit", fontSize: 13 }} />
            </div>
            <div style={{ marginTop: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#5A5A5A", marginBottom: 6 }}>
                <span>Booked this week</span><span style={{ color: "#1A1A1A", fontWeight: 500 }}>{me.capacity}%</span>
              </div>
              <Bar value={me.capacity} />
            </div>
          </Panel>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Panel title="My open tasks" pad={false} action={<Link to="/tasks" style={linkBtn}>All tasks</Link>}>
            {open.map((t, i) => {
              const late = daysFromToday(parseISO(t.due)) < 0;
              return (
                <Link key={t.id} to={`/tasks?task=${t.id}`} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 20px", borderTop: i ? "1px solid #F4F4F2" : "none", textDecoration: "none" }}>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#1A1A1A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</span>
                    <span style={{ display: "block", fontSize: 12, color: "#5A5A5A" }}>{t.project} · {t.status}</span>
                  </span>
                  <span style={{ fontSize: 12, color: late ? "#A33A2A" : "#5A5A5A", fontWeight: late ? 600 : 400, whiteSpace: "nowrap" }}>{dueLabel(parseISO(t.due))}</span>
                </Link>
              );
            })}
          </Panel>

          <Panel title="My projects" pad={false}>
            {involved.map((p, i) => {
              const meta = projectMeta[p.id];
              return (
                <Link key={p.id} to={`/projects/${p.id}`} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 20px", borderTop: i ? "1px solid #F4F4F2" : "none", textDecoration: "none" }}>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#1A1A1A" }}>{p.name}</span>
                    <span style={{ display: "block", fontSize: 12, color: "#5A5A5A" }}>{meta.client} · {meta.lead === me.id ? "Lead" : "Contributor"}</span>
                  </span>
                  <Tag tone={meta.health === "On Track" ? "muted" : meta.health === "Delayed" ? "danger" : "neutral"}>{meta.health}</Tag>
                </Link>
              );
            })}
          </Panel>
        </div>
      </div>
    </PageShell>
  );
}
