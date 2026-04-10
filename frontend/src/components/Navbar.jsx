import { useAuth } from "../context/AuthContext";

export default function Navbar({ page, setPage }) {
  const { user, logout } = useAuth();

  const nav = { background: "rgba(6,6,16,0.95)", borderBottom: "1px solid #1e1e3a", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(8px)", fontFamily: "'DM Sans', sans-serif" };
  const wrap = { maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem", height: 60, display: "flex", alignItems: "center", gap: "1rem" };
  const btn = (active) => ({ padding: "0.4rem 1rem", borderRadius: 8, border: "1px solid", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600, fontFamily: "inherit", transition: "all 0.15s", background: active ? "#6366f1" : "transparent", color: active ? "white" : "#555", borderColor: active ? "#6366f1" : "#1e1e3a" });

  return (
    <nav style={nav}>
      <div style={wrap}>
        <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "white", cursor: "pointer", flexShrink: 0 }} onClick={() => setPage("home")}>
          Short<span style={{ color: "#6366f1" }}>Link</span>
        </div>

        <div style={{ flex: 1 }}/>

        <button style={btn(page === "home")} onClick={() => setPage("home")}>Home</button>

        {user ? (
          <>
            <button style={btn(page === "dashboard")} onClick={() => setPage("dashboard")}>Dashboard</button>
            <span style={{ color: "#555", fontSize: "0.82rem" }}>Hi, {user.name}</span>
            <button onClick={() => { logout(); setPage("home"); }}
              style={{ ...btn(false), color: "#ef4444", borderColor: "#3a1a1a" }}>
              Logout
            </button>
          </>
        ) : (
          <button onClick={() => setPage("auth")}
            style={{ padding: "0.4rem 1.25rem", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", borderRadius: 8, color: "white", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", fontFamily: "inherit" }}>
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}
