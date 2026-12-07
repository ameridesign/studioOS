import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCheck, ArrowRight } from "lucide-react";
import { useInbox, inboxStore, type InboxKind } from "../data/studio";
import { PageShell, PageHeader, Panel, EmptyState, Tag, TextArea, lightBtn, darkBtn, usePersisted, toast } from "../components/kit";

const FILTERS: ("All" | "Unread" | InboxKind)[] = ["All", "Unread", "Feedback", "Approval", "Mention", "Request", "System"];

export default function InboxPage() {
  const navigate = useNavigate();
  const items = useInbox();
  const [filter, setFilter] = usePersisted<(typeof FILTERS)[number]>("inbox:filter", "All");
  const [openId, setOpenId] = useState<string | null>(items.find((i) => !i.read)?.id ?? null);
  const [reply, setReply] = useState("");
  const detailRef = useRef<HTMLDivElement>(null);

  const visible = items.filter((i) => filter === "All" || (filter === "Unread" ? !i.read : i.kind === filter));
  const current = items.find((i) => i.id === openId) ?? null;
  const unread = items.filter((i) => !i.read).length;

  const open = (id: string) => {
    setOpenId(id);
    setReply("");
    inboxStore.set((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)));
    if (window.innerWidth < 1024) setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const archive = (id: string) => {
    const item = items.find((x) => x.id === id);
    inboxStore.set((xs) => xs.filter((x) => x.id !== id));
    setOpenId(null);
    toast("Archived", { label: "Undo", onClick: () => item && inboxStore.set((xs) => [item, ...xs]) });
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="Inbox"
        title="Inbox"
        subtitle={unread ? `${unread} unread · client feedback, approvals and mentions in one place` : "You're all caught up"}
        actions={
          <button style={lightBtn} disabled={!unread} onClick={() => { inboxStore.set((xs) => xs.map((x) => ({ ...x, read: true }))); toast("All marked as read"); }}>
            <CheckCheck size={14} /> Mark all read
          </button>
        }
      />

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            style={{
              height: 32, padding: "0 12px", borderRadius: 999, fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit",
              border: filter === f ? "1px solid #1A1A1A" : "1px solid #E8E8E6",
              background: filter === f ? "#1A1A1A" : "white", color: filter === f ? "white" : "#3A3A3A",
            }}
          >
            {f}{f === "Unread" && unread ? ` · ${unread}` : ""}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-3">
        <Panel pad={false}>
          {visible.length === 0 ? (
            <EmptyState title="Nothing here" body="New feedback and approvals will show up in this list." />
          ) : (
            visible.map((i, idx) => (
              <button
                key={i.id}
                onClick={() => open(i.id)}
                style={{
                  width: "100%", textAlign: "left", display: "flex", gap: 12, padding: "14px 20px", cursor: "pointer", fontFamily: "inherit",
                  border: "none", borderTop: idx ? "1px solid #F4F4F2" : "none",
                  background: openId === i.id ? "#F6F6F4" : "white",
                }}
              >
                <span aria-hidden style={{ width: 8, height: 8, borderRadius: "50%", marginTop: 6, flexShrink: 0, background: i.read ? "transparent" : "#1A1A1A" }} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <span style={{ fontSize: 12, color: "#5A5A5A" }}>{i.from}</span>
                    <span style={{ fontSize: 12, color: "#5A5A5A", whiteSpace: "nowrap" }}>{i.when}</span>
                  </span>
                  <span style={{ display: "block", fontSize: 13, fontWeight: i.read ? 400 : 600, color: "#1A1A1A", margin: "2px 0" }}>{i.title}</span>
                  <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <Tag tone="muted">{i.kind}</Tag>
                    <span style={{ fontSize: 12, color: "#5A5A5A" }}>{i.project}</span>
                  </span>
                </span>
              </button>
            ))
          )}
        </Panel>

        <div ref={detailRef} style={{ scrollMarginTop: 72 }}><Panel>
          {!current ? (
            <EmptyState title="Select a message" body="Pick something from the list to read and act on it." />
          ) : (
            <div>
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 8 }}>
                <Tag tone="strong">{current.kind}</Tag>
                <span style={{ fontSize: 12, color: "#5A5A5A" }}>{current.project} · {current.when}</span>
              </div>
              <h2 style={{ fontSize: 18, fontWeight: 500, color: "#1A1A1A", margin: "0 0 4px", lineHeight: 1.3 }}>{current.title}</h2>
              <p style={{ fontSize: 13, color: "#5A5A5A", margin: "0 0 14px" }}>From {current.from}</p>
              <p style={{ fontSize: 14, color: "#3A3A3A", lineHeight: 1.6, margin: "0 0 18px" }}>{current.body}</p>
              {current.kind !== "System" && (
                <>
                  <TextArea placeholder={`Reply to ${current.from.split(" (")[0]}…`} value={reply} onChange={(e) => setReply(e.target.value)} />
                  <div style={{ height: 10 }} />
                </>
              )}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {current.kind !== "System" && (
                  <button style={{ ...darkBtn, opacity: reply.trim() ? 1 : 0.5 }} disabled={!reply.trim()} onClick={() => { toast("Reply sent"); archive(current.id); }}>Send reply</button>
                )}
                {current.kind === "Approval" && (
                  <button style={lightBtn} onClick={() => { toast("Approved"); archive(current.id); }}>Approve</button>
                )}
                <button style={lightBtn} onClick={() => navigate(current.link)}>Open <ArrowRight size={13} /></button>
                <button style={lightBtn} onClick={() => archive(current.id)}>Archive</button>
              </div>
            </div>
          )}
        </Panel></div>
      </div>
    </PageShell>
  );
}
