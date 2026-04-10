import { useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Home({ setPage }) {
  const { user } = useAuth();
  const [url, setUrl]         = useState("");
  const [alias, setAlias]     = useState("");
  const [title, setTitle]     = useState("");
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied]   = useState(false);

  const shorten = async () => {
    if (!url.trim()) { setError("Please enter a URL"); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const d = await api("/urls/shorten", {
        method: "POST",
        body: JSON.stringify({ original_url: url, custom_alias: alias || undefined, title: title || undefined }),
      });
      setResult(d);
      setUrl(""); setAlias(""); setTitle("");
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  const copy = () => {
    navigator.clipboard.writeText(result.short_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const s = {
    page:  { background: "#060610", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", color: "white" },
    hero:  { textAlign: "center", padding: "5rem 1.5rem 3rem", maxWidth: 760, margin: "0 auto" },
    inp:   { width: "100%", background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 12, padding: "0.85rem 1.1rem", color: "white", fontSize: "1rem", outline: "none", fontFamily: "inherit", boxSizing: "border-box" },
    smInp: { background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 10, padding: "0.65rem 0.9rem", color: "white", fontSize: "0.85rem", outline: "none", fontFamily: "inherit", flex: 1 },
    btn:   { padding: "0.85rem 2rem", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", borderRadius: 12, color: "white", fontWeight: 700, fontSize: "1rem", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" },
  };

  return (
    <div style={s.page}>
      {/* Hero */}
      <div style={s.hero}>
        <div style={{ display: "inline-block", background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 20, padding: "0.3rem 1rem", fontSize: "0.8rem", color: "#818cf8", marginBottom: "1.5rem" }}>
          ⚡ Fast, Free, Powerful URL Shortener
        </div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 800, lineHeight: 1.1, marginBottom: "1rem" }}>
          Shorten. Share.<br/>
          <span style={{ background: "linear-gradient(135deg,#6366f1,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Track Everything.
          </span>
        </h1>
        <p style={{ color: "#555", fontSize: "1.1rem", marginBottom: "2.5rem" }}>
          Transform long URLs into short, trackable links with click analytics.
        </p>

        {/* Main input box */}
        <div style={{ background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 16, padding: "1.5rem", marginBottom: "1rem", textAlign: "left" }}>
          <div style={{ display: "flex", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <input value={url} onChange={e => setUrl(e.target.value)} style={s.inp}
              placeholder="https://your-very-long-url.com/goes/here"
              onKeyDown={e => e.key === "Enter" && shorten()}/>
            <button onClick={shorten} disabled={loading} style={s.btn}>
              {loading ? "..." : "Shorten →"}
            </button>
          </div>

          {/* Optional fields */}
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <input value={alias} onChange={e => setAlias(e.target.value)} style={s.smInp}
              placeholder="Custom alias (optional)"/>
            <input value={title} onChange={e => setTitle(e.target.value)} style={s.smInp}
              placeholder="Title (optional)"/>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: "0.75rem 1rem", color: "#f87171", fontSize: "0.85rem", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.4)", borderRadius: 14, padding: "1.25rem", animation: "fadeIn 0.3s ease" }}>
            <div style={{ color: "#818cf8", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>
              ✅ URL Shortened Successfully!
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#a78bfa", flex: 1 }}>
                {result.short_url}
              </div>
              <button onClick={copy}
                style={{ padding: "0.5rem 1.25rem", background: copied ? "#10b981" : "#6366f1", border: "none", borderRadius: 8, color: "white", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", fontSize: "0.85rem" }}>
                {copied ? "✓ Copied!" : "Copy"}
              </button>
              <a href={result.short_url} target="_blank" rel="noreferrer"
                style={{ padding: "0.5rem 1rem", background: "transparent", border: "1px solid #6366f1", borderRadius: 8, color: "#818cf8", fontWeight: 600, fontSize: "0.85rem", textDecoration: "none" }}>
                Open ↗
              </a>
            </div>
            <div style={{ color: "#555", fontSize: "0.78rem", marginTop: "0.5rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {result.original_url}
            </div>
          </div>
        )}
      </div>

      {/* Stats row */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 1.5rem 3rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginBottom: "3rem" }}>
          {[
            { val: "10M+", label: "Links Shortened", icon: "🔗" },
            { val: "500M+", label: "Total Clicks Tracked", icon: "📊" },
            { val: "99.9%", label: "Uptime Guaranteed", icon: "⚡" },
          ].map(s => (
            <div key={s.label} style={{ background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 14, padding: "1.5rem", textAlign: "center" }}>
              <div style={{ fontSize: "1.5rem", marginBottom: "0.3rem" }}>{s.icon}</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "white" }}>{s.val}</div>
              <div style={{ color: "#555", fontSize: "0.78rem", marginTop: "0.25rem" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Features */}
        <h2 style={{ textAlign: "center", fontSize: "1.5rem", fontWeight: 700, marginBottom: "1.5rem" }}>Why ShortLink?</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: "1rem" }}>
          {[
            { icon: "⚡", title: "Lightning Fast", desc: "Sub-millisecond redirects with global CDN support" },
            { icon: "📊", title: "Click Analytics", desc: "Track clicks, devices, referrers, and locations" },
            { icon: "✏️", title: "Custom Aliases", desc: "Create branded short URLs with your own keywords" },
            { icon: "🔒", title: "Secure & Reliable", desc: "HTTPS by default, 99.9% uptime guarantee" },
            { icon: "📱", title: "QR Codes", desc: "Auto-generate QR codes for every short link" },
            { icon: "📅", title: "Link Expiry", desc: "Set expiration dates for time-sensitive campaigns" },
          ].map(f => (
            <div key={f.title} style={{ background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 14, padding: "1.25rem" }}>
              <div style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>{f.icon}</div>
              <div style={{ color: "white", fontWeight: 700, marginBottom: "0.3rem" }}>{f.title}</div>
              <div style={{ color: "#555", fontSize: "0.82rem", lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        {!user && (
          <div style={{ background: "linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.15))", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 16, padding: "2.5rem", textAlign: "center", marginTop: "2rem" }}>
            <h3 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "0.5rem" }}>Want to track your links?</h3>
            <p style={{ color: "#666", marginBottom: "1.5rem" }}>Sign up free to see click analytics, manage links, and more.</p>
            <button onClick={() => setPage("auth")}
              style={{ padding: "0.8rem 2rem", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", borderRadius: 10, color: "white", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", fontSize: "0.95rem" }}>
              Get Started Free →
            </button>
          </div>
        )}
      </div>

      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
