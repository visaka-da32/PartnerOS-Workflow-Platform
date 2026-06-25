import { useState, useMemo } from "react";

// ─── SAMPLE DATA (Phase 5) ───────────────────────────────────────────────────
const INDUSTRIES = ["SaaS","Fintech","Edtech","Hardware","Consulting","Healthcare","Media","Retail","Logistics","Legal"];
const STAGES = ["Lead Identified","Owner Assigned","Outreach Sent","Response Received","Negotiation","Internal Approval","Agreement Signed","Payment Processing","Deliverables","Closed"];
const OWNERS = ["Priya Nair","James Osei","Luna Reyes","Tom Harwick","Aisha Patel"];
const ROLES = { current: "Team Lead" };

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function generatePartners() {
  const companies = [
    "Stripe","Notion","Linear","Figma","Vercel","Loom","Miro","Airtable","Webflow","Zapier",
    "Intercom","Segment","Mixpanel","Amplitude","PostHog","Retool","Supabase","PlanetScale","Railway","Fly.io",
    "Duolingo","Coursera","Masterclass","Brilliant","Codecademy","Khan Academy","Udemy","Pluralsight","Treehouse","Skillshare",
    "Brex","Ramp","Mercury","Plaid","Codat","Moov","Unit","Column","Treasury Prime","Modern Treasury",
    "Arduino","Raspberry Pi","Particle","Balena","Blues Wireless","Twilio","Vonage","MessageBird","Bandwidth","Telnyx",
  ];
  const now = Date.now();
  return companies.map((name, i) => {
    const stageIdx = Math.min(Math.floor(Math.random() * STAGES.length * 1.3), STAGES.length - 1);
    const created = new Date(now - randInt(5, 180) * 86400000);
    const sla = new Date(created.getTime() + randInt(7, 30) * 86400000);
    const breached = sla < new Date();
    return {
      id: `P${String(i+1).padStart(3,"0")}`,
      name,
      industry: INDUSTRIES[Math.floor(name.length * 3.7) % INDUSTRIES.length],
      website: `https://${name.toLowerCase().replace(/\s/g,"-")}.com`,
      stage: STAGES[stageIdx],
      stageIdx,
      owner: OWNERS[i % OWNERS.length],
      value: randInt(5, 120) * 1000,
      created: created.toISOString().split("T")[0],
      sla: sla.toISOString().split("T")[0],
      slaBreached: breached && stageIdx < STAGES.length - 1,
      notes: [
        { date: created.toISOString().split("T")[0], text: "Partner identified via conference." },
        ...(stageIdx > 1 ? [{ date: new Date(created.getTime()+3*86400000).toISOString().split("T")[0], text: "Initial outreach email sent." }] : []),
        ...(stageIdx > 3 ? [{ date: new Date(created.getTime()+8*86400000).toISOString().split("T")[0], text: "Responded positively. Scheduling intro call." }] : []),
        ...(stageIdx > 4 ? [{ date: new Date(created.getTime()+15*86400000).toISOString().split("T")[0], text: "Negotiation ongoing. Revised terms shared." }] : []),
      ],
      approvalStatus: stageIdx === 5 ? rand(["Pending","Approved","Rejected"]) : stageIdx > 5 ? "Approved" : null,
      paymentStatus: stageIdx === 7 ? rand(["Pending","Processing","Complete"]) : stageIdx > 7 ? "Complete" : null,
    };
  });
}

const PARTNERS = generatePartners();

// ─── STAGE CONFIG ──────────────────────────────────────────────────────────────
const STAGE_COLORS = {
  "Lead Identified": "#6366f1",
  "Owner Assigned": "#8b5cf6",
  "Outreach Sent": "#3b82f6",
  "Response Received": "#06b6d4",
  "Negotiation": "#f59e0b",
  "Internal Approval": "#f97316",
  "Agreement Signed": "#10b981",
  "Payment Processing": "#14b8a6",
  "Deliverables": "#84cc16",
  "Closed": "#22c55e",
};

const SLA_DAYS = { "Outreach Sent": 7, "Negotiation": 14, "Payment Processing": 10 };

// ─── ANALYTICS HELPERS ────────────────────────────────────────────────────────
function computeAnalytics(partners) {
  const total = partners.length;
  const closed = partners.filter(p => p.stage === "Closed").length;
  const convRate = ((closed / total) * 100).toFixed(1);
  const totalRevenue = partners.filter(p => p.stageIdx >= 6).reduce((s, p) => s + p.value, 0);
  const breached = partners.filter(p => p.slaBreached).length;
  const stageCounts = {};
  STAGES.forEach(s => { stageCounts[s] = 0; });
  partners.forEach(p => { stageCounts[p.stage]++; });
  const bottleneck = Object.entries(stageCounts).sort((a,b) => b[1]-a[1])[0];
  const byIndustry = {};
  INDUSTRIES.forEach(ind => {
    const group = partners.filter(p => p.industry === ind);
    const conv = group.filter(p => p.stage === "Closed").length;
    byIndustry[ind] = { total: group.length, closed: conv, rate: group.length ? ((conv/group.length)*100).toFixed(0) : 0 };
  });
  return { total, closed, convRate, totalRevenue, breached, stageCounts, bottleneck, byIndustry };
}

// ─── ICONS ──────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 16 }) => {
  const icons = {
    dashboard: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
    partners: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
    analytics: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z",
    approvals: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    kanban: "M4 6h4v13H4zm6 0h4v13h-4zm6 0h4v13h-4z",
    warning: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
    arrow: "M8 5v14l11-7z",
    clock: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z",
    money: "M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z",
    check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    x: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
    chevron: "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
    search: "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
    escalate: "M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d={icons[name] || icons.dashboard} />
    </svg>
  );
};

// ─── BADGE ────────────────────────────────────────────────────────────────────
const Badge = ({ label, color }) => (
  <span style={{
    display: "inline-block", padding: "2px 10px", borderRadius: 20,
    fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
    background: color + "22", color, border: `1px solid ${color}44`
  }}>{label}</span>
);

// ─── SLA CHIP ─────────────────────────────────────────────────────────────────
const SLAChip = ({ breached }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", gap: 4,
    padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600,
    background: breached ? "#fef2f2" : "#f0fdf4",
    color: breached ? "#dc2626" : "#16a34a",
    border: `1px solid ${breached ? "#fecaca" : "#bbf7d0"}`,
  }}>
    {breached ? "⚠ SLA Breach" : "✓ On Track"}
  </span>
);

// ─── METRIC CARD ─────────────────────────────────────────────────────────────
const MetricCard = ({ label, value, sub, accent }) => (
  <div style={{
    background: "#fff", borderRadius: 12, padding: "20px 24px",
    border: "1px solid #e5e7eb", boxShadow: "0 1px 4px #0001",
    borderLeft: `4px solid ${accent}`,
  }}>
    <div style={{ fontSize: 26, fontWeight: 800, color: "#111827", letterSpacing: -1 }}>{value}</div>
    <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", marginTop: 2 }}>{label}</div>
    {sub && <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>{sub}</div>}
  </div>
);

// ─── FUNNEL BAR ──────────────────────────────────────────────────────────────
const FunnelBar = ({ stage, count, total, color }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
    <div style={{ width: 140, fontSize: 12, color: "#6b7280", textAlign: "right", flexShrink: 0 }}>{stage}</div>
    <div style={{ flex: 1, background: "#f3f4f6", borderRadius: 6, height: 22, overflow: "hidden" }}>
      <div style={{ width: `${(count/total)*100}%`, background: color, height: "100%", borderRadius: 6, transition: "width 0.4s", display: "flex", alignItems: "center", paddingLeft: 8 }}>
        {count > 0 && <span style={{ fontSize: 11, color: "#fff", fontWeight: 700 }}>{count}</span>}
      </div>
    </div>
    <div style={{ width: 40, fontSize: 12, color: "#374151", fontWeight: 600 }}>{((count/total)*100).toFixed(0)}%</div>
  </div>
);

// ─── TIMELINE ─────────────────────────────────────────────────────────────────
const Timeline = ({ notes }) => (
  <div style={{ paddingLeft: 16, borderLeft: "2px solid #e5e7eb" }}>
    {notes.map((n, i) => (
      <div key={i} style={{ position: "relative", marginBottom: 16, paddingLeft: 16 }}>
        <div style={{
          position: "absolute", left: -21, top: 4, width: 10, height: 10,
          borderRadius: "50%", background: "#6366f1", border: "2px solid #fff", boxShadow: "0 0 0 2px #6366f1"
        }} />
        <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 2 }}>{n.date}</div>
        <div style={{ fontSize: 13, color: "#374151" }}>{n.text}</div>
      </div>
    ))}
  </div>
);

// ─── APPROVAL CHAIN ──────────────────────────────────────────────────────────
const ApprovalChain = ({ status }) => {
  const steps = [
    { role: "Exec", done: true },
    { role: "Team Lead", done: status !== "Pending" },
    { role: "Finance", done: status === "Approved" },
  ];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0, marginTop: 8 }}>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center" }}>
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 4
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: s.done ? "#6366f1" : "#e5e7eb",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: s.done ? "#fff" : "#9ca3af", fontSize: 14
            }}>
              {s.done ? "✓" : "○"}
            </div>
            <span style={{ fontSize: 10, color: "#6b7280" }}>{s.role}</span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ width: 40, height: 2, background: s.done ? "#6366f1" : "#e5e7eb", margin: "0 4px", marginBottom: 18 }} />
          )}
        </div>
      ))}
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("dashboard");
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [kanbanMode, setKanbanMode] = useState(false);

  const analytics = useMemo(() => computeAnalytics(PARTNERS), []);

  const filtered = useMemo(() => PARTNERS.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.owner.toLowerCase().includes(search.toLowerCase()) ||
      p.industry.toLowerCase().includes(search.toLowerCase());
    const matchStage = stageFilter === "All" || p.stage === stageFilter;
    return matchSearch && matchStage;
  }), [search, stageFilter]);

  const pendingApprovals = PARTNERS.filter(p => p.approvalStatus === "Pending");
  const breachedPartners = PARTNERS.filter(p => p.slaBreached);

  // ── SIDEBAR ────────────────────────────────────────────────────────────────
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "partners", label: "Partners", icon: "partners" },
    { id: "analytics", label: "Analytics", icon: "analytics" },
    { id: "approvals", label: "Approvals", icon: "approvals", badge: pendingApprovals.length },
    { id: "intelligence", label: "Process Intelligence", icon: "escalate" },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Inter', system-ui, sans-serif", background: "#f8fafc", color: "#111827" }}>
      {/* SIDEBAR */}
      <div style={{
        width: 220, background: "#0f172a", display: "flex", flexDirection: "column",
        padding: "24px 0", flexShrink: 0,
      }}>
        <div style={{ padding: "0 20px 24px", borderBottom: "1px solid #1e293b" }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#6366f1", letterSpacing: 2, textTransform: "uppercase" }}>PartnerOS</div>
          <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>Lifecycle Platform</div>
        </div>
        <div style={{ padding: "16px 0", flex: 1 }}>
          {nav.map(n => (
            <button key={n.id} onClick={() => { setView(n.id); setSelected(null); }} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%",
              padding: "10px 20px", background: view === n.id ? "#1e293b" : "transparent",
              border: "none", cursor: "pointer", color: view === n.id ? "#e2e8f0" : "#64748b",
              fontSize: 13, fontWeight: view === n.id ? 600 : 400, textAlign: "left",
              borderLeft: view === n.id ? "3px solid #6366f1" : "3px solid transparent",
              transition: "all 0.15s",
            }}>
              <Icon name={n.icon} size={15} />
              {n.label}
              {n.badge > 0 && (
                <span style={{
                  marginLeft: "auto", background: "#dc2626", color: "#fff",
                  fontSize: 10, fontWeight: 700, borderRadius: 10, padding: "1px 6px"
                }}>{n.badge}</span>
              )}
            </button>
          ))}
        </div>
        <div style={{ padding: "16px 20px", borderTop: "1px solid #1e293b" }}>
          <div style={{ fontSize: 12, color: "#475569" }}>Signed in as</div>
          <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>Team Lead</div>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, overflow: "auto" }}>

        {/* ── PARTNER DETAIL ──────────────────────────────────────────────── */}
        {selected && (
          <div style={{ padding: 32, maxWidth: 900 }}>
            <button onClick={() => setSelected(null)} style={{
              background: "none", border: "none", color: "#6366f1", cursor: "pointer",
              fontSize: 13, fontWeight: 600, marginBottom: 20, display: "flex", alignItems: "center", gap: 6
            }}>← Back to {view === "partners" ? "Partners" : "Dashboard"}</button>

            <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 24 }}>
              <div style={{
                width: 56, height: 56, borderRadius: 12, background: "#6366f1",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20, fontWeight: 800, color: "#fff",
              }}>{selected.name[0]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{selected.name}</h2>
                  <Badge label={selected.industry} color="#6366f1" />
                  {selected.slaBreached && <SLAChip breached />}
                </div>
                <div style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>
                  {selected.website} · Owner: <strong>{selected.owner}</strong> · Value: <strong>${(selected.value/1000).toFixed(0)}k</strong>
                </div>
              </div>
            </div>

            {/* STAGE TRACKER */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24, marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 16 }}>Workflow Stage</div>
              <div style={{ display: "flex", alignItems: "center", gap: 0, overflowX: "auto", paddingBottom: 8 }}>
                {STAGES.map((s, i) => {
                  const active = s === selected.stage;
                  const done = i < selected.stageIdx;
                  return (
                    <div key={s} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                      <div style={{
                        display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                        minWidth: 70,
                      }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: "50%",
                          background: done ? "#6366f1" : active ? "#6366f1" : "#e5e7eb",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 11, color: (done || active) ? "#fff" : "#9ca3af",
                          fontWeight: 700, border: active ? "3px solid #6366f155" : "none",
                          boxShadow: active ? "0 0 0 3px #6366f133" : "none",
                        }}>{done ? "✓" : i + 1}</div>
                        <span style={{ fontSize: 9, color: active ? "#6366f1" : done ? "#374151" : "#9ca3af", textAlign: "center", fontWeight: active ? 700 : 400, maxWidth: 60 }}>{s}</span>
                      </div>
                      {i < STAGES.length - 1 && (
                        <div style={{ width: 20, height: 2, background: done ? "#6366f1" : "#e5e7eb", margin: "0 2px", marginBottom: 18, flexShrink: 0 }} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {/* TIMELINE */}
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 16 }}>Activity Timeline</div>
                <Timeline notes={selected.notes} />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {/* APPROVAL CHAIN */}
                {selected.approvalStatus && (
                  <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 8 }}>Approval Chain</div>
                    <Badge
                      label={selected.approvalStatus}
                      color={selected.approvalStatus === "Approved" ? "#16a34a" : selected.approvalStatus === "Rejected" ? "#dc2626" : "#f59e0b"}
                    />
                    <ApprovalChain status={selected.approvalStatus} />
                  </div>
                )}

                {/* SLA */}
                <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 8 }}>SLA Status</div>
                  <SLAChip breached={selected.slaBreached} />
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 8 }}>Due: {selected.sla}</div>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>Created: {selected.created}</div>
                </div>

                {/* PAYMENT */}
                {selected.paymentStatus && (
                  <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 8 }}>Payment</div>
                    <Badge
                      label={selected.paymentStatus}
                      color={selected.paymentStatus === "Complete" ? "#16a34a" : "#f59e0b"}
                    />
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#111827", marginTop: 8 }}>
                      ${selected.value.toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── DASHBOARD ────────────────────────────────────────────────────── */}
        {!selected && view === "dashboard" && (
          <div style={{ padding: 32 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Partnership Dashboard</h1>
            <p style={{ color: "#6b7280", fontSize: 13, margin: "0 0 28px" }}>Overview of your partnership lifecycle pipeline</p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
              <MetricCard label="Total Partners" value={analytics.total} sub="All time" accent="#6366f1" />
              <MetricCard label="Conversion Rate" value={`${analytics.convRate}%`} sub="Lead → Closed" accent="#10b981" />
              <MetricCard label="Pipeline Revenue" value={`$${(analytics.totalRevenue/1000).toFixed(0)}k`} sub="Signed & beyond" accent="#f59e0b" />
              <MetricCard label="SLA Breaches" value={analytics.breached} sub="Need attention" accent="#dc2626" />
            </div>

            {/* BREACHES */}
            {breachedPartners.length > 0 && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: 20, marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <Icon name="warning" size={16} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#dc2626" }}>SLA Breaches — Immediate Attention Required</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {breachedPartners.slice(0, 8).map(p => (
                    <button key={p.id} onClick={() => setSelected(p)} style={{
                      padding: "6px 12px", background: "#fff", border: "1px solid #fecaca",
                      borderRadius: 8, fontSize: 12, cursor: "pointer", color: "#dc2626", fontWeight: 600
                    }}>
                      {p.name} · {p.stage}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STAGE PIPELINE */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24, marginBottom: 24 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#374151", marginBottom: 16 }}>Pipeline Funnel</div>
              {STAGES.map(s => (
                <FunnelBar key={s} stage={s} count={analytics.stageCounts[s]} total={analytics.total} color={STAGE_COLORS[s]} />
              ))}
            </div>

            {/* RECENT */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#374151", marginBottom: 16 }}>Recent Activity</div>
              {PARTNERS.slice(0, 6).map(p => (
                <div key={p.id} onClick={() => setSelected(p)} style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "10px 0",
                  borderBottom: "1px solid #f3f4f6", cursor: "pointer",
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8, background: "#6366f1",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 700, color: "#fff",
                  }}>{p.name[0]}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>{p.stage} · {p.owner}</div>
                  </div>
                  <Badge label={p.industry} color={STAGE_COLORS[p.stage] || "#6366f1"} />
                  {p.slaBreached && <SLAChip breached />}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PARTNERS ─────────────────────────────────────────────────────── */}
        {!selected && view === "partners" && (
          <div style={{ padding: 32 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Partners</h1>
                <p style={{ color: "#6b7280", fontSize: 13, margin: 0 }}>{filtered.length} partners</p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setKanbanMode(!kanbanMode)} style={{
                  padding: "8px 16px", borderRadius: 8, border: "1px solid #e5e7eb",
                  background: kanbanMode ? "#6366f1" : "#fff", color: kanbanMode ? "#fff" : "#374151",
                  fontSize: 13, cursor: "pointer", fontWeight: 600,
                }}>
                  {kanbanMode ? "📋 List" : "⬜ Kanban"}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              <div style={{ position: "relative", flex: 1 }}>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search partners, owners, industries..."
                  style={{
                    width: "100%", padding: "10px 16px 10px 36px", borderRadius: 8,
                    border: "1px solid #e5e7eb", fontSize: 13, outline: "none",
                    background: "#fff", boxSizing: "border-box",
                  }}
                />
                <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}>
                  <Icon name="search" size={15} />
                </span>
              </div>
              <select value={stageFilter} onChange={e => setStageFilter(e.target.value)} style={{
                padding: "10px 12px", borderRadius: 8, border: "1px solid #e5e7eb",
                fontSize: 13, background: "#fff", color: "#374151",
              }}>
                <option>All</option>
                {STAGES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>

            {kanbanMode ? (
              // KANBAN BOARD
              <div style={{ display: "flex", gap: 16, overflowX: "auto", paddingBottom: 16 }}>
                {STAGES.slice(0, 6).map(stage => {
                  const cards = filtered.filter(p => p.stage === stage);
                  return (
                    <div key={stage} style={{ minWidth: 220, flexShrink: 0 }}>
                      <div style={{
                        fontSize: 12, fontWeight: 700, color: "#fff",
                        padding: "6px 12px", borderRadius: "8px 8px 0 0",
                        background: STAGE_COLORS[stage],
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                      }}>
                        <span>{stage}</span>
                        <span style={{ background: "#ffffff33", borderRadius: 10, padding: "1px 7px" }}>{cards.length}</span>
                      </div>
                      <div style={{ background: "#f8fafc", border: "1px solid #e5e7eb", borderTop: "none", borderRadius: "0 0 8px 8px", minHeight: 120, padding: 8, display: "flex", flexDirection: "column", gap: 8 }}>
                        {cards.map(p => (
                          <div key={p.id} onClick={() => setSelected(p)} style={{
                            background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8,
                            padding: "10px 12px", cursor: "pointer", transition: "box-shadow 0.15s",
                          }}>
                            <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
                            <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{p.owner}</div>
                            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                              <Badge label={p.industry} color={STAGE_COLORS[stage]} />
                              {p.slaBreached && <SLAChip breached />}
                            </div>
                          </div>
                        ))}
                        {cards.length === 0 && <div style={{ fontSize: 12, color: "#d1d5db", padding: 8, textAlign: "center" }}>No partners</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              // LIST VIEW
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#f9fafb" }}>
                      {["Partner","Industry","Stage","Owner","Value","SLA",""].map(h => (
                        <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#6b7280", letterSpacing: 0.5, textTransform: "uppercase", borderBottom: "1px solid #e5e7eb" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p, i) => (
                      <tr key={p.id} style={{ borderBottom: "1px solid #f3f4f6", transition: "background 0.1s" }}>
                        <td style={{ padding: "12px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 6, background: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#fff" }}>{p.name[0]}</div>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                              <div style={{ fontSize: 11, color: "#9ca3af" }}>{p.id}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "12px 16px" }}><Badge label={p.industry} color={STAGE_COLORS[p.stage] || "#6366f1"} /></td>
                        <td style={{ padding: "12px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: STAGE_COLORS[p.stage] }} />
                            <span style={{ fontSize: 12, color: "#374151" }}>{p.stage}</span>
                          </div>
                        </td>
                        <td style={{ padding: "12px 16px", fontSize: 12, color: "#374151" }}>{p.owner}</td>
                        <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600, color: "#111827" }}>${(p.value/1000).toFixed(0)}k</td>
                        <td style={{ padding: "12px 16px" }}><SLAChip breached={p.slaBreached} /></td>
                        <td style={{ padding: "12px 16px" }}>
                          <button onClick={() => setSelected(p)} style={{ padding: "5px 12px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff", fontSize: 12, cursor: "pointer", color: "#6366f1", fontWeight: 600 }}>View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── ANALYTICS ────────────────────────────────────────────────────── */}
        {!selected && view === "analytics" && (
          <div style={{ padding: 32 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Analytics</h1>
            <p style={{ color: "#6b7280", fontSize: 13, margin: "0 0 28px" }}>Pipeline metrics and conversion intelligence</p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
              {/* FUNNEL */}
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#374151", marginBottom: 16 }}>Conversion Funnel</div>
                {STAGES.map(s => (
                  <FunnelBar key={s} stage={s} count={analytics.stageCounts[s]} total={analytics.total} color={STAGE_COLORS[s]} />
                ))}
              </div>

              {/* INDUSTRY */}
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#374151", marginBottom: 16 }}>Industry Segmentation</div>
                {Object.entries(analytics.byIndustry).filter(([,v]) => v.total > 0).sort((a,b) => b[1].total - a[1].total).map(([ind, data]) => (
                  <div key={ind} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <div style={{ width: 80, fontSize: 11, color: "#6b7280", textAlign: "right" }}>{ind}</div>
                    <div style={{ flex: 1, background: "#f3f4f6", borderRadius: 6, height: 18 }}>
                      <div style={{ width: `${(data.total/analytics.total)*100}%`, background: "#6366f1", height: "100%", borderRadius: 6 }} />
                    </div>
                    <span style={{ fontSize: 11, color: "#374151", width: 30 }}>{data.total}</span>
                    <span style={{ fontSize: 11, color: "#10b981", fontWeight: 600, width: 36 }}>{data.rate}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* BOTTLENECK + SLA */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
              <MetricCard
                label="Biggest Bottleneck"
                value={analytics.bottleneck[0].split(" ").slice(0,2).join(" ")}
                sub={`${analytics.bottleneck[1]} partners stuck`}
                accent="#f59e0b"
              />
              <MetricCard
                label="SLA Breach Rate"
                value={`${((analytics.breached/analytics.total)*100).toFixed(1)}%`}
                sub={`${analytics.breached} of ${analytics.total} partners`}
                accent="#dc2626"
              />
              <MetricCard
                label="Active Pipeline Value"
                value={`$${(PARTNERS.filter(p=>p.stageIdx>=3&&p.stageIdx<9).reduce((s,p)=>s+p.value,0)/1000).toFixed(0)}k`}
                sub="Negotiation to Deliverables"
                accent="#10b981"
              />
            </div>
          </div>
        )}

        {/* ── APPROVALS ────────────────────────────────────────────────────── */}
        {!selected && view === "approvals" && (
          <div style={{ padding: 32 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Approval Queue</h1>
            <p style={{ color: "#6b7280", fontSize: 13, margin: "0 0 28px" }}>{pendingApprovals.length} cases awaiting your approval</p>

            {pendingApprovals.length === 0 ? (
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: 32, textAlign: "center", color: "#16a34a" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>✓</div>
                <div style={{ fontWeight: 700 }}>All caught up!</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>No pending approvals</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {pendingApprovals.map(p => (
                  <div key={p.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 24 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{p.industry} · Owner: {p.owner} · Value: ${(p.value/1000).toFixed(0)}k</div>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => setSelected(p)} style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", fontSize: 12, cursor: "pointer", color: "#374151" }}>View Case</button>
                        <button style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "#10b981", fontSize: 12, cursor: "pointer", color: "#fff", fontWeight: 600 }}>✓ Approve</button>
                        <button style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "#dc2626", fontSize: 12, cursor: "pointer", color: "#fff", fontWeight: 600 }}>✕ Reject</button>
                      </div>
                    </div>
                    <ApprovalChain status="Pending" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── PROCESS INTELLIGENCE ─────────────────────────────────────────── */}
        {!selected && view === "intelligence" && (
          <div style={{ padding: 32 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Process Intelligence</h1>
            <p style={{ color: "#6b7280", fontSize: 13, margin: "0 0 28px" }}>AI-driven bottleneck detection and failure path analysis</p>

            {/* BOTTLENECK REPORT */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24, marginBottom: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#374151", marginBottom: 16 }}>Stage Congestion Analysis</div>
              {STAGES.map(stage => {
                const count = analytics.stageCounts[stage];
                const pct = (count / analytics.total) * 100;
                const isHot = pct > 15;
                return (
                  <div key={stage} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, padding: 12, borderRadius: 8, background: isHot ? "#fef3c7" : "#f9fafb", border: `1px solid ${isHot ? "#fde68a" : "#f3f4f6"}` }}>
                    <div style={{ width: 12, height: 12, borderRadius: "50%", background: STAGE_COLORS[stage], flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>{stage}</div>
                    </div>
                    <div style={{ width: 180, background: "#e5e7eb", borderRadius: 6, height: 10, overflow: "hidden" }}>
                      <div style={{ width: `${Math.min(pct*3,100)}%`, background: isHot ? "#f59e0b" : STAGE_COLORS[stage], height: "100%", borderRadius: 6 }} />
                    </div>
                    <div style={{ width: 80, fontSize: 12, color: "#374151", fontWeight: 600 }}>{count} partners</div>
                    {isHot && <span style={{ fontSize: 11, color: "#d97706", fontWeight: 700 }}>⚠ Bottleneck</span>}
                    {SLA_DAYS[stage] && <span style={{ fontSize: 11, color: "#6b7280" }}>SLA: {SLA_DAYS[stage]}d</span>}
                  </div>
                );
              })}
            </div>

            {/* OWNER LOAD */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#374151", marginBottom: 16 }}>Owner Workload</div>
                {OWNERS.map(owner => {
                  const cases = PARTNERS.filter(p => p.owner === owner);
                  const breached = cases.filter(p => p.slaBreached).length;
                  return (
                    <div key={owner} style={{ marginBottom: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600 }}>{owner}</span>
                        <span style={{ color: "#6b7280" }}>{cases.length} cases {breached > 0 && <span style={{ color: "#dc2626" }}>· {breached} breached</span>}</span>
                      </div>
                      <div style={{ background: "#f3f4f6", borderRadius: 6, height: 8 }}>
                        <div style={{ width: `${(cases.length/PARTNERS.length)*100*3}%`, maxWidth: "100%", background: breached > 1 ? "#dc2626" : "#6366f1", height: "100%", borderRadius: 6 }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#374151", marginBottom: 16 }}>Common Failure Paths</div>
                {[
                  { path: "Outreach → Stalled", count: PARTNERS.filter(p=>p.stage==="Outreach Sent"&&p.slaBreached).length, color: "#f59e0b" },
                  { path: "Negotiation → Dropped", count: PARTNERS.filter(p=>p.stage==="Negotiation"&&p.slaBreached).length, color: "#f97316" },
                  { path: "Approval → Rejected", count: PARTNERS.filter(p=>p.approvalStatus==="Rejected").length, color: "#dc2626" },
                  { path: "Payment → Delayed", count: PARTNERS.filter(p=>p.paymentStatus==="Pending").length, color: "#ef4444" },
                ].map(item => (
                  <div key={item.path} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: item.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, flex: 1, color: "#374151" }}>{item.path}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: item.color }}>{item.count} cases</span>
                  </div>
                ))}

                <div style={{ marginTop: 20, padding: 16, background: "#f0f9ff", borderRadius: 8, border: "1px solid #bae6fd" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#0369a1", marginBottom: 6 }}>💡 Recommendation</div>
                  <div style={{ fontSize: 12, color: "#0c4a6e" }}>
                    {analytics.bottleneck[1] > 5
                      ? `${analytics.bottleneck[0]} is your largest bottleneck with ${analytics.bottleneck[1]} partners. Consider adding a dedicated owner or reducing SLA targets.`
                      : "Pipeline is flowing well. Monitor SLA breaches in Negotiation stage for early intervention."}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
