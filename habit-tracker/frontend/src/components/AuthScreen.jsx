import { useState } from "react";
import { Sprout } from "lucide-react";
import { api, setToken } from "../api";
import { C } from "../theme";

export default function AuthScreen({ onAuthed }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const fn = mode === "login" ? api.login : api.register;
      const data = await fn(email.trim(), password);
      setToken(data.token);
      onAuthed(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Public Sans', sans-serif",
        padding: 20,
      }}
    >
      <form
        onSubmit={submit}
        style={{
          background: C.surface,
          border: `1px solid ${C.line}`,
          borderRadius: 16,
          padding: 32,
          width: "100%",
          maxWidth: 380,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <Sprout size={22} color={C.moss} />
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 600, color: C.ink }}>
            Habit Garden
          </div>
        </div>
        <div style={{ color: C.inkSoft, fontSize: 14, marginBottom: 22 }}>
          {mode === "login" ? "Welcome back. Log in to see today's list." : "Create an account to start your garden."}
        </div>

        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }}>
          Email
        </label>
        <input
          type="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 8,
            border: `1px solid ${C.line}`,
            fontSize: 14,
            marginBottom: 16,
            background: C.bg,
          }}
        />

        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }}>
          Password
        </label>
        <input
          type="password"
          required
          minLength={mode === "register" ? 8 : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === "register" ? "At least 8 characters" : "••••••••"}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 8,
            border: `1px solid ${C.line}`,
            fontSize: 14,
            marginBottom: 20,
            background: C.bg,
          }}
        />

        {error && (
          <div style={{ background: C.clayLight, color: C.clay, padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          style={{
            width: "100%",
            background: C.moss,
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "11px 0",
            fontSize: 14,
            fontWeight: 600,
            cursor: busy ? "default" : "pointer",
            opacity: busy ? 0.7 : 1,
          }}
        >
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: C.inkSoft }}>
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
            style={{ background: "none", border: "none", color: C.mossDark, fontWeight: 600, cursor: "pointer", fontSize: 13, padding: 0 }}
          >
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </div>
      </form>
    </div>
  );
}
