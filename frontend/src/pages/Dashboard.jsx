import { useState, useEffect } from "react";
import { api } from "../api";

export default function Dashboard() {
  const [urls, setUrls]       = useState([]);
  const [stats, setStats]     = useState({});
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [u, s] = await Promise.all([api("/urls/my-urls"), api("/urls/stats")]);
      setUrls(u); setStats(s);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const copy = (url, id) => {
    navigator.clipboard.writeText(url.short_url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const deleteUrl = async (id) => {
    if (!confirm("Delete this link?")) return;
    await api(`/urls/${id}`, { method: "DELETE" });
    setUrls(urls.filter(u => u.id !== id));
  };

  const toggleUrl = async (id) => {
    const updated = await api(`/urls/${id}/toggle`, { method: "PUT" });
    setUrls(urls.map(u => u.id === id ? updated : u));
  };

  const loadAnalytics = async (url) => {
    setSelected(url);
    const a = await api(`/urls/${url.id}/analytics`);
    setAnalytics(a);
  };

  const s = {
    page:  { background: "#060610", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", color: "white", padding: "2rem 1.5rem" },
    card:  { background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 14 },
    stat:  { background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 14, padding: "1.25rem", textAlign: "center" },
    btn:   (c) => ({ padding: "0.35rem 0.75rem", border: "1px solid", borderRadius: 7, fontSize: "0.72rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", background: "transparent", borderColor: c, color: c }),
  };

  return (
    <div style={s.page}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "1.5rem" }}>Dashboard</h1>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
          {[
            { val: stats.total_urls || 0,   label: "Total Links",   color: "#6366f1" },
            { val: stats.total_clicks || 0, label: "Total Clicks",  color: "#10b981" },
            { val: stats.active_urls || 0,  label: "Active Links",  color: "#f59e0b" },
            { val: stats.top_url ? stats.top_url.clicks : 0, label: "Best Link Clicks", color: "#ec4899" },
          ].map(st => (
            <div key={st.label} style={s.stat}>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: st.color }}>{st.val}</div>
              <div style={{ color: "#555", fontSize: "0.72rem", marginTop: "0.25rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>{st.label}</div>
            </div>
          ))}
        </div>

        {/* URL table */}
        <div style={s.card}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid #1e1e3a", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: 700, fontSize: "0.9rem" }}>Your Links</span>
            <span style={{ color: "#555", fontSize: "0.78rem" }}>{urls.length} links</span>
          </div>

          {loading ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "#555" }}>Loading...</div>
          ) : urls.length === 0 ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "#555" }}>
              No links yet. Go to Home to shorten your first URL!
            </div>
          ) : (
            urls.map(url => (
              <div key={url.id} style={{ padding: "1rem 1.25rem", borderBottom: "1px solid #0e0e1a", display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.2rem" }}>
                    <span style={{ color: "#a78bfa", fontWeight: 700, fontSize: "0.9rem" }}>{url.short_url}</span>
                    <span style={{ padding: "0.1rem 0.45rem", borderRadius: 4, fontSize: "0.62rem", fontWeight: 700,
                      background: url.is_active ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)",
                      color: url.is_active ? "#10b981" : "#ef4444" }}>
                      {url.is_active ? "Active" : "Disabled"}
                    </span>
                    {url.title && <span style={{ color: "#555", fontSize: "0.75rem" }}>{url.title}</span>}
                  </div>
                  <div style={{ color: "#444", fontSize: "0.75rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {url.original_url}
                  </div>
                  <div style={{ color: "#555", fontSize: "0.7rem", marginTop: "0.2rem" }}>
                    {new Date(url.created_at).toLocaleDateString()} · {url.clicks} clicks
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.4rem", flexShrink: 0 }}>
                  <button onClick={() => copy(url, url.id)} style={s.btn(copiedId === url.id ? "#10b981" : "#6366f1")}>
                    {copiedId === url.id ? "✓" : "Copy"}
                  </button>
                  <button onClick={() => loadAnalytics(url)} style={s.btn("#f59e0b")}>Stats</button>
                  <button onClick={() => toggleUrl(url.id)} style={s.btn(url.is_active ? "#f59e0b" : "#10b981")}>
                    {url.is_active ? "Disable" : "Enable"}
                  </button>
                  <button onClick={() => deleteUrl(url.id)} style={s.btn("#ef4444")}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Analytics Modal */}
        {selected && analytics && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}
            onClick={e => e.target === e.currentTarget && setSelected(null)}>
            <div style={{ background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 18, padding: "2rem", width: "100%", maxWidth: 600, maxHeight: "85vh", overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "1rem" }}>Analytics</div>
                  <div style={{ color: "#a78bfa", fontSize: "0.82rem" }}>{selected.short_url}</div>
                </div>
                <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: "#555", fontSize: "1.3rem", cursor: "pointer" }}>✕</button>
              </div>

              {/* Stats grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.75rem", marginBottom: "1.5rem" }}>
                {[
                  { val: analytics.total_clicks, label: "Total Clicks", color: "#6366f1" },
                  { val: analytics.devices?.find(d => d.name === "Desktop")?.count || 0, label: "Desktop", color: "#10b981" },
                  { val: analytics.devices?.find(d => d.name === "Mobile")?.count || 0, label: "Mobile", color: "#f59e0b" },
                ].map(st => (
                  <div key={st.label} style={{ background: "#111", border: "1px solid #1e1e3a", borderRadius: 10, padding: "1rem", textAlign: "center" }}>
                    <div style={{ fontSize: "1.5rem", fontWeight: 800, color: st.color }}>{st.val}</div>
                    <div style={{ color: "#555", fontSize: "0.7rem", marginTop: "0.2rem" }}>{st.label}</div>
                  </div>
                ))}
              </div>

              {/* Referrers */}
              <div style={{ marginBottom: "1.25rem" }}>
                <div style={{ color: "#666", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.75rem" }}>Top Referrers</div>
                {analytics.referrers?.length > 0 ? analytics.referrers.map(r => (
                  <div key={r.name} style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: "1px solid #111", fontSize: "0.82rem" }}>
                    <span style={{ color: "#888" }}>{r.name}</span>
                    <span style={{ color: "#6366f1", fontWeight: 700 }}>{r.count} clicks</span>
                  </div>
                )) : <div style={{ color: "#555", fontSize: "0.82rem" }}>No clicks yet</div>}
              </div>

              {/* Recent clicks */}
              <div>
                <div style={{ color: "#666", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.75rem" }}>Recent Clicks</div>
                {analytics.recent_clicks?.length > 0 ? analytics.recent_clicks.map((c, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "0.4rem 0", borderBottom: "1px solid #111", fontSize: "0.78rem" }}>
                    <span style={{ color: "#888" }}>{c.device} · {c.referrer}</span>
                    <span style={{ color: "#555" }}>{new Date(c.clicked_at).toLocaleString()}</span>
                  </div>
                )) : <div style={{ color: "#555", fontSize: "0.82rem" }}>No clicks yet</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
