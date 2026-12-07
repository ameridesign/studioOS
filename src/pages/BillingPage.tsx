import { useState } from "react";
import { Download, Check } from "lucide-react";
import { team } from "./TeamPage";
import { addDays, fmtLong, fmtShort, TODAY } from "../lib/dates";
import { PageShell, PageHeader, Panel, Stat, Tag, Bar, Modal, PrimaryButton, SecondaryButton, darkBtn, lightBtn, usePersisted, toast } from "../components/kit";

type PlanId = "Solo" | "Studio" | "Agency";
const PLANS: { id: PlanId; price: number; seats: number; storage: number; perks: string[] }[] = [
  { id: "Solo", price: 9, seats: 1, storage: 20, perks: ["Unlimited tasks and docs", "1 app integration"] },
  { id: "Studio", price: 29, seats: 8, storage: 200, perks: ["Client portal and invoices", "All integrations", "Automations"] },
  { id: "Agency", price: 79, seats: 25, storage: 1000, perks: ["Everything in Studio", "Advanced reporting", "Priority support"] },
];

const history = [0, 1, 2, 3, 4].map((m) => {
  const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - m, 1);
  return { id: `SOS-${2611 - m}`, date: d, amount: 29 };
});

export default function BillingPage() {
  const [planId, setPlanId] = usePersisted<PlanId>("billing:plan", "Studio");
  const [yearly, setYearly] = usePersisted("billing:yearly", false);
  const [changing, setChanging] = useState(false);
  const [pick, setPick] = useState<PlanId>(planId);
  const plan = PLANS.find((p) => p.id === planId)!;
  const seatsUsed = team.length;
  const storageUsed = 68;
  const renew = addDays(new Date(TODAY.getFullYear(), TODAY.getMonth() + 1, 1), 0);
  const price = (p: number) => (yearly ? Math.round(p * 10) : p);

  const download = (id: string) => {
    const blob = new Blob([`Studio OS invoice ${id}\nPlan: ${planId}\nAmount: €${plan.price}.00\n`], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${id}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="Account"
        title="Billing & Plan"
        subtitle={`${plan.id} plan · renews ${fmtLong(renew)}`}
        actions={<button style={darkBtn} onClick={() => { setPick(planId); setChanging(true); }}>Change plan</button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" style={{ marginBottom: 16 }}>
        <Stat value={`€${price(plan.price)}`} label={yearly ? "per year" : "per month"} />
        <Stat value={`${seatsUsed} / ${plan.seats}`} label="Seats used" />
        <Stat value={`${storageUsed} GB`} label={`of ${plan.storage} GB storage`} />
        <Stat value={fmtShort(renew)} label="Next payment" />
      </div>

      {seatsUsed > plan.seats && (
        <div style={{ background: "#FBEDEA", color: "#A33A2A", borderRadius: 14, padding: "12px 16px", fontSize: 13, marginBottom: 16 }}>
          Your team has {seatsUsed} members but the {plan.id} plan includes {plan.seats} seat{plan.seats === 1 ? "" : "s"}. Upgrade or remove members.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-3">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Panel title="Usage">
            {[
              { label: "Seats", used: seatsUsed, total: plan.seats, unit: "" },
              { label: "Storage", used: storageUsed, total: plan.storage, unit: " GB" },
            ].map((u) => {
              const pct = Math.min(100, Math.round((u.used / u.total) * 100));
              return (
                <div key={u.label} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#5A5A5A", marginBottom: 6 }}>
                    <span>{u.label}</span><span style={{ color: "#1A1A1A", fontWeight: 500 }}>{u.used}{u.unit} of {u.total}{u.unit}</span>
                  </div>
                  <Bar value={pct} strong={pct >= 90} />
                </div>
              );
            })}
          </Panel>
          <Panel title="Payment method">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <div>
                <p style={{ fontSize: 13, fontWeight: 500, color: "#1A1A1A", margin: 0 }}>Visa ending in 4242</p>
                <p style={{ fontSize: 12, color: "#5A5A5A", margin: "2px 0 0" }}>Demo card for this prototype</p>
              </div>
              <button style={lightBtn} onClick={() => toast("Payment details are managed by your payment provider")}>Update</button>
            </div>
          </Panel>
        </div>

        <Panel title="Invoices" pad={false}>
          {history.map((h, i) => (
            <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 20px", borderTop: i ? "1px solid #F4F4F2" : "none" }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#1A1A1A" }}>{h.id}</span>
                <span style={{ display: "block", fontSize: 12, color: "#5A5A5A" }}>{fmtLong(h.date)} · €{h.amount}.00</span>
              </span>
              <Tag tone="muted">Paid</Tag>
              <button style={{ ...lightBtn, height: 32, padding: "0 10px" }} aria-label={`Download ${h.id}`} onClick={() => download(h.id)}><Download size={13} /></button>
            </div>
          ))}
        </Panel>
      </div>

      <Modal
        open={changing}
        title="Change plan"
        width={560}
        onClose={() => setChanging(false)}
        footer={<><SecondaryButton onClick={() => setChanging(false)}>Cancel</SecondaryButton><PrimaryButton disabled={pick === planId} onClick={() => { setPlanId(pick); setChanging(false); toast(`Switched to ${pick}`); }}>Switch to {pick}</PrimaryButton></>}
      >
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          {[false, true].map((y) => (
            <button key={String(y)} aria-pressed={yearly === y} onClick={() => setYearly(y)} style={{ height: 32, padding: "0 12px", borderRadius: 999, fontSize: 13, fontFamily: "inherit", cursor: "pointer", border: yearly === y ? "1px solid #1A1A1A" : "1px solid #E8E8E6", background: yearly === y ? "#1A1A1A" : "white", color: yearly === y ? "white" : "#3A3A3A" }}>
              {y ? "Yearly · 2 months free" : "Monthly"}
            </button>
          ))}
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {PLANS.map((p) => (
            <button key={p.id} onClick={() => setPick(p.id)} aria-pressed={pick === p.id} style={{ textAlign: "left", padding: "14px 16px", borderRadius: 14, cursor: "pointer", fontFamily: "inherit", background: "white", border: pick === p.id ? "1.5px solid #1A1A1A" : "1px solid #E8E8E6" }}>
              <span style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#1A1A1A" }}>{p.id}{p.id === planId ? " · current" : ""}</span>
                <span style={{ fontSize: 14, color: "#1A1A1A" }}>€{price(p.price)}<span style={{ fontSize: 12, color: "#5A5A5A" }}>/{yearly ? "yr" : "mo"}</span></span>
              </span>
              <span style={{ display: "block", fontSize: 12, color: "#5A5A5A", margin: "4px 0 6px" }}>{p.seats} seat{p.seats === 1 ? "" : "s"} · {p.storage} GB</span>
              {p.perks.map((k) => <span key={k} style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12, color: "#3A3A3A" }}><Check size={12} /> {k}</span>)}
              {p.seats < seatsUsed && <span style={{ display: "block", fontSize: 12, color: "#A33A2A", marginTop: 6 }}>Not enough seats for your {seatsUsed} members</span>}
            </button>
          ))}
        </div>
      </Modal>
    </PageShell>
  );
}
