import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Auth({ setPage }) {
  const { login, register } = useAuth();
  const [mode, setMode]     = useState("login");
  const [form, setForm]     = useState({ name: "", email: "", password: "" });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      setPage("dashboard");
    } catch (err) { setError(err.message); }
    setLoading(false);
  };

  const inp = { width: "100%", background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 10, padding: "0.75rem 1rem", color: "white", fontSize: "0.9rem", outline: "none", fontFamily: "inherit", marginBottom: "1rem", boxSizing: "border-box" };
  const lbl = { display: "block", color: "#555", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.35rem" };

  return (
    <div style={{ background: "#060610", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: "white" }}>
            Short<span style={{ color: "#6366f1" }}>Link</span>
          </div>
          <div style={{ color: "#555", fontSize: "0.85rem", marginTop: "0.4rem" }}>
            Free URL shortener with analytics
          </div>
        </div>

        <div style={{ background: "#0e0e1a", border: "1px solid #1e1e3a", borderRadius: 18, padding: "2rem" }}>
          <div style={{ display: "flex", background: "#060610", borderRadius: 12, padding: 4, marginBottom: "1.5rem" }}>
            {["login", "register"].map(m => (
              <button key={m} onClick={() => setMode(m)}
                style={{ flex: 1, padding: "0.5rem", border: "none", borderRadius: 10, cursor: "pointer", fontFamily: "inherit", fontSize: "0.85rem", fontWeight: 600, textTransform: "capitalize",
                  background: mode === m ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "transparent",
                  color: mode === m ? "white" : "#555" }}>
                {m}
              </button>
            ))}
          </div>

          <form onSubmit={submit}>
            {mode === "register" && (
              <><label style={lbl}>Full Name</label>
              <input name="name" value={form.name} onChange={handle} required placeholder="Your name" style={inp}/></>
            )}
            <label style={lbl}>Email</label>
            <input name="email" type="email" value={form.email} onChange={handle} required placeholder="you@example.com" style={inp}/>
            <label style={lbl}>Password</label>
            <input name="password" type="password" value={form.password} onChange={handle} required placeholder="••••••••" style={inp}/>

            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: "0.65rem 1rem", color: "#f87171", fontSize: "0.82rem", marginBottom: "1rem" }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              style={{ width: "100%", padding: "0.8rem", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", borderRadius: 10, color: "white", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", fontFamily: "inherit", opacity: loading ? 0.7 : 1 }}>
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p style={{ textAlign: "center", color: "#555", fontSize: "0.82rem", marginTop: "1.25rem" }}>
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setMode(mode === "login" ? "register" : "login")}
              style={{ background: "none", border: "none", color: "#818cf8", cursor: "pointer", fontWeight: 600, fontFamily: "inherit" }}>
              {mode === "login" ? "Register" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
