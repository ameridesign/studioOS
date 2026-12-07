import { useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { RefreshCw, ExternalLink, LayoutGrid, PenTool } from "lucide-react";
import { projects } from "../data/mockData";
import { PageShell, PageHeader, Panel, Stat, Tag, EmptyState, darkBtn, lightBtn, usePersisted, toast } from "../components/kit";

const APPS = {
  trello: {
    name: "Trello", icon: LayoutGrid, color: "#0079bf", noun: "boards",
    blurb: "Cards from linked boards show up as tasks. Moving a card to Done completes the task here.",
    items: { "atlas-crm": ["Atlas · Delivery", "Atlas · Client requests"], "studioos-v2": ["StudioOS sprint board"], "mobile-app": ["Research backlog"], "website-redesign": [] as string[] },
  },
  figma: {
    name: "Figma", icon: PenTool, color: "#a259ff", noun: "files",
    blurb: "Linked files appear on project pages. Comments from clients land in your inbox.",
    items: { "atlas-crm": ["Atlas CRM — UI", "Atlas — Flows"], "studioos-v2": ["StudioOS v2 — Design system", "StudioOS v2 — Screens"], "mobile-app": ["Mobile — Prototype"], "website-redesign": ["Website — Landing"] },
  },
} as const;

type AppId = keyof typeof APPS;

export default function AppPage() {
  const { app = "" } = useParams();
  const [connected, setConnected] = usePersisted<Record<string, boolean>>("apps:connected", { trello: true, figma: true });
  const [synced, setSynced] = useState("12 minutes ago");
  const [syncing, setSyncing] = useState(false);
  if (!(app in APPS)) return <Navigate to="/settings" replace />;
  const a = APPS[app as AppId];
  const isOn = connected[app] ?? false;
  const items = a.items as Record<string, readonly string[]>;
  const linked = Object.values(items).reduce((s, xs) => s + xs.length, 0);

  const sync = () => {
    setSyncing(true);
    setTimeout(() => { setSyncing(false); setSynced("just now"); toast(`${a.name} synced · ${linked} ${a.noun} up to date`); }, 900);
  };
  const toggle = () => {
    setConnected({ ...connected, [app]: !isOn });
    toast(isOn ? `${a.name} disconnected` : `${a.name} connected`, isOn ? { label: "Undo", onClick: () => setConnected({ ...connected, [app]: true }) } : undefined);
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="Apps"
        title={a.name}
        subtitle={a.blurb}
        actions={
          <>
            {isOn && <button style={lightBtn} onClick={sync} disabled={syncing}><RefreshCw size={14} className={syncing ? "animate-spin" : ""} /> {syncing ? "Syncing…" : "Sync now"}</button>}
            <button style={isOn ? lightBtn : darkBtn} onClick={toggle}>{isOn ? "Disconnect" : `Connect ${a.name}`}</button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" style={{ marginBottom: 16 }}>
        <Stat value={isOn ? "Connected" : "Off"} label="Status" />
        <Stat value={isOn ? linked : 0} label={`Linked ${a.noun}`} />
        <Stat value={isOn ? Object.values(items).filter((x) => x.length).length : 0} label="Projects using it" />
        <Stat value={isOn ? synced : "—"} label="Last sync" />
      </div>

      <Panel title={`${a.name} ${a.noun} by project`} pad={false}>
        {!isOn ? (
          <EmptyState title={`${a.name} is not connected`} body={`Connect it to link ${a.noun} to your projects.`} action={<button style={darkBtn} onClick={toggle}>Connect {a.name}</button>} />
        ) : (
          projects.map((p, i) => {
            const xs = items[p.id] ?? [];
            return (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 20px", borderTop: i ? "1px solid #F4F4F2" : "none", flexWrap: "wrap" }}>
                <Link to={`/projects/${p.id}`} style={{ width: 170, minHeight: 32, display: "flex", alignItems: "center", fontSize: 13, fontWeight: 500, color: "#1A1A1A", textDecoration: "none" }}>{p.name}</Link>
                <span style={{ flex: 1, display: "flex", gap: 6, flexWrap: "wrap", minWidth: 0 }}>
                  {xs.length === 0 ? <span style={{ fontSize: 12, color: "#5A5A5A" }}>Nothing linked</span> : xs.map((x) => <Tag key={x} tone="muted">{x}</Tag>)}
                </span>
                <button style={{ ...lightBtn, height: 32 }} onClick={() => toast(`Opening ${xs[0] ?? a.name} in ${a.name}`)}>
                  {xs.length ? <>Open <ExternalLink size={12} /></> : `Link ${a.noun.slice(0, -1)}`}
                </button>
              </div>
            );
          })
        )}
      </Panel>
    </PageShell>
  );
}
