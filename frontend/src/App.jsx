import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";

function AppInner() {
  const [page, setPage] = useState("home");
  const { loading }     = useAuth();

  if (loading) return (
    <div style={{ background: "#060610", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#6366f1", fontSize: "1.3rem", fontFamily: "'DM Sans', sans-serif" }}>Loading...</div>
    </div>
  );

  return (
    <div style={{ background: "#060610", minHeight: "100vh" }}>
      <Navbar page={page} setPage={setPage} />
      {page === "home"      && <Home setPage={setPage} />}
      {page === "dashboard" && <Dashboard />}
      {page === "auth"      && <Auth setPage={setPage} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
