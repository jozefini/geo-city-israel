"use client";

import { useState } from "react";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setBusy(true);
    setError("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    if (res?.ok) {
      window.location.replace("/");
      return;
    }
    const body = await res?.json().catch(() => null);
    setError(body?.error || "Could not reach the server.");
    setBusy(false);
  }

  return (
    <main style={styles.page}>
      <form onSubmit={submit} style={styles.card}>
        <div style={styles.title}>QA City Test</div>
        <div style={styles.sub}>Enter the password to continue.</div>
        <input name="password" type="password" autoFocus required placeholder="Password" style={styles.input} />
        {error ? <div style={styles.error}>{error}</div> : null}
        <button type="submit" disabled={busy} style={{ ...styles.button, opacity: busy ? 0.6 : 1 }}>
          {busy ? "Checking…" : "Enter"}
        </button>
      </form>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", display: "grid", placeItems: "center", background: "#f1f5f9", fontFamily: "Inter, system-ui, sans-serif", margin: 0 },
  card: { width: 320, background: "#fff", borderRadius: 16, padding: 28, boxShadow: "0 10px 30px rgba(15,23,42,.08)", display: "flex", flexDirection: "column", gap: 12 },
  title: { fontSize: 18, fontWeight: 700, color: "#0f172a" },
  sub: { fontSize: 13, color: "#64748b", marginTop: -6 },
  input: { height: 40, borderRadius: 10, border: "1px solid #cbd5e1", padding: "0 12px", fontSize: 14, outline: "none" },
  error: { fontSize: 12.5, color: "#e11d48" },
  button: { height: 40, borderRadius: 10, border: 0, background: "#4f46e5", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" },
};
