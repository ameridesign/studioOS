import { useState, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus, Mail } from "lucide-react";
import { clients as seedClients, invoices as seedInvoices, eur, type Client, type Invoice } from "../data/studio";
import { projects } from "../data/mockData";
import { parseISO, fmtShort, daysFromToday } from "../lib/dates";
import { PageShell, PageHeader, Panel, Stat, Tag, Modal, Field, TextInput, PrimaryButton, SecondaryButton, darkBtn, lightBtn, toast } from "../components/kit";

const statusTone = { Paid: "muted", Open: "neutral", Overdue: "danger" } as const;

export default function ClientsPage() {
  const [params, setParams] = useSearchParams();
  const [clients, setClients] = useState<Client[]>(seedClients);
  const [invoices, setInvoices] = useState<Invoice[]>(seedInvoices);
  const [selected, setSelected] = useState(seedClients[0].id);
  const detailRef = useRef<HTMLDivElement>(null);
  const [creating, setCreating] = useState(params.get("new") === "1");

  const client = clients.find((c) => c.id === selected) ?? clients[0];
  const open = invoices.filter((i) => i.status !== "Paid");
  const overdue = invoices.filter((i) => i.status === "Overdue");
  const sum = (xs: Invoice[]) => xs.reduce((s, i) => s + i.amount, 0);
  const clientInvoices = invoices.filter((i) => i.clientId === client.id).sort((a, b) => b.issued.localeCompare(a.issued));

  const markPaid = (id: string) => {
    setInvoices((xs) => xs.map((x) => (x.id === id ? { ...x, status: "Paid" } : x)));
    toast(`${id} marked as paid`, { label: "Undo", onClick: () => setInvoices(seedInvoices.map((x) => invoices.find((y) => y.id === x.id) ?? x)) });
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="Management"
        title="Clients"
        subtitle={`${clients.length} clients · ${eur(sum(open))} outstanding`}
        actions={<button style={darkBtn} onClick={() => setCreating(true)}><Plus size={14} strokeWidth={2.5} /> New client</button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" style={{ marginBottom: 16 }}>
        <Stat value={clients.length} label="Active clients" />
        <Stat value={eur(sum(open))} label={`Outstanding · ${open.length} invoices`} />
        <Stat value={eur(sum(overdue))} label={`Overdue · ${overdue.length} invoice${overdue.length === 1 ? "" : "s"}`} />
        <Stat value={eur(sum(invoices.filter((i) => i.status === "Paid")))} label="Paid this quarter" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-3">
        <Panel pad={false}>
          {clients.map((c, i) => {
            const due = invoices.filter((x) => x.clientId === c.id && x.status !== "Paid");
            const late = due.some((x) => x.status === "Overdue");
            return (
              <button
                key={c.id}
                onClick={() => { setSelected(c.id); if (window.innerWidth < 1024) setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }}
                aria-pressed={selected === c.id}
                style={{ width: "100%", textAlign: "left", display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", border: "none", borderTop: i ? "1px solid #F4F4F2" : "none", background: selected === c.id ? "#F6F6F4" : "white", cursor: "pointer", fontFamily: "inherit" }}
              >
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#1A1A1A" }}>{c.name}</span>
                  <span style={{ display: "block", fontSize: 12, color: "#5A5A5A" }}>{c.contact} · client since {c.since}</span>
                </span>
                {due.length > 0 && <Tag tone={late ? "danger" : "neutral"}>{eur(due.reduce((s, x) => s + x.amount, 0))}</Tag>}
              </button>
            );
          })}
        </Panel>

        <div ref={detailRef} style={{ display: "flex", flexDirection: "column", gap: 12, scrollMarginTop: 72 }}>
          <Panel title={client.name} action={<a href={`mailto:${client.email}`} style={{ ...lightBtn, height: 32 }}><Mail size={13} /> Email</a>}>
            <p style={{ fontSize: 13, fontWeight: 500, color: "#1A1A1A", margin: 0 }}>{client.contact}, {client.role}</p>
            <p style={{ fontSize: 13, color: "#5A5A5A", margin: "2px 0 10px" }}>{client.email}</p>
            <p style={{ fontSize: 13, color: "#3A3A3A", lineHeight: 1.5, margin: "0 0 12px" }}>{client.note}</p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {client.projectIds.length === 0 && <span style={{ fontSize: 13, color: "#5A5A5A" }}>No projects yet</span>}
              {client.projectIds.map((id) => {
                const p = projects.find((x) => x.id === id);
                return p ? <Link key={id} to={`/projects/${id}`} style={{ ...lightBtn, height: 32 }}>{p.name}</Link> : null;
              })}
            </div>
          </Panel>

          <Panel title="Invoices" pad={false}>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: 520 }}>
                {clientInvoices.length === 0 && <p style={{ padding: "16px 20px", fontSize: 13, color: "#5A5A5A", margin: 0 }}>No invoices yet.</p>}
                {clientInvoices.map((inv, i) => {
                  const days = daysFromToday(parseISO(inv.due));
                  return (
                    <div key={inv.id} style={{ display: "grid", gridTemplateColumns: "80px minmax(0,1fr) 80px 120px 210px", gap: 10, alignItems: "center", padding: "12px 20px", borderTop: i ? "1px solid #F4F4F2" : "none" }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: "#1A1A1A" }}>{inv.id}</span>
                      <span style={{ fontSize: 12, color: "#5A5A5A" }}>{inv.project}</span>
                      <span style={{ fontSize: 13, color: "#1A1A1A", fontVariantNumeric: "tabular-nums" }}>{eur(inv.amount)}</span>
                      <span style={{ fontSize: 12, color: inv.status === "Overdue" ? "#A33A2A" : "#5A5A5A" }}>
                        {inv.status === "Paid" ? `Issued ${fmtShort(parseISO(inv.issued))}` : days < 0 ? `${-days} days overdue` : `Due ${fmtShort(parseISO(inv.due))}`}
                      </span>
                      <span style={{ display: "flex", gap: 6, justifyContent: "flex-end", alignItems: "center" }}>
                        <Tag tone={statusTone[inv.status]}>{inv.status}</Tag>
                        {inv.status === "Overdue" && <button style={{ ...lightBtn, height: 30, padding: "0 10px" }} onClick={() => toast(`Reminder sent to ${client.contact}`)}>Remind</button>}
                        {inv.status !== "Paid" && <button style={{ ...lightBtn, height: 30, padding: "0 10px" }} onClick={() => markPaid(inv.id)}>Mark paid</button>}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Panel>
        </div>
      </div>

      <NewClientModal
        open={creating}
        onClose={() => { setCreating(false); if (params.get("new")) setParams({}); }}
        onCreate={(c) => { setClients((xs) => [...xs, c]); setSelected(c.id); setCreating(false); if (params.get("new")) setParams({}); toast(`${c.name} added`); }}
      />
    </PageShell>
  );
}

function NewClientModal({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (c: Client) => void }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const valid = name.trim() && contact.trim() && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const submit = () => {
    if (!valid) return;
    onCreate({ id: `c-${Date.now()}`, name: name.trim(), contact: contact.trim(), role: "Main contact", email: email.trim(), since: String(new Date().getFullYear()), projectIds: [], note: "New client. Add a first project to get started." });
    setName(""); setContact(""); setEmail("");
  };
  return (
    <Modal open={open} title="New client" onClose={onClose} footer={<><SecondaryButton onClick={onClose}>Cancel</SecondaryButton><PrimaryButton onClick={submit} disabled={!valid}>Add client</PrimaryButton></>}>
      <Field label="Company"><TextInput autoFocus placeholder="e.g. Halden & Co." value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Main contact"><TextInput placeholder="Full name" value={contact} onChange={(e) => setContact(e.target.value)} /></Field>
      <Field label="Email"><TextInput type="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }} /></Field>
    </Modal>
  );
}
