// frontend/src/pages/LoginPage.jsx
import React, { useState } from "react";

export function LoginPage({ onLogin, loading, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) return;
    onLogin({ email, password });
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top, #020617 0, #020617 40%, #020617 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        color: "#e5e7eb",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "rgba(15,23,42,0.95)",
          borderRadius: "0.75rem",
          border: "1px solid #1f2937",
          boxShadow:
            "0 20px 40px rgba(0,0,0,0.65), 0 0 0 1px rgba(15,23,42,0.9)",
          padding: "1.75rem",
        }}
      >
        <div style={{ marginBottom: "1.5rem", textAlign: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "2.5rem",
              height: "2.5rem",
              borderRadius: "9999px",
              background:
                "radial-gradient(circle at 30% 30%, #38bdf8 0, #0ea5e9 30%, #0f172a 80%)",
              boxShadow:
                "0 0 20px rgba(56,189,248,0.45), 0 0 40px rgba(8,47,73,0.9)",
              marginBottom: "0.75rem",
            }}
          >
            <span style={{ fontWeight: 700, fontSize: "1rem" }}>DTF</span>
          </div>
          <h1
            style={{
              fontSize: "1.35rem",
              fontWeight: 600,
              letterSpacing: "0.04em",
            }}
          >
            DailyTechFin Console
          </h1>
          <p
            style={{
              marginTop: "0.25rem",
              fontSize: "0.85rem",
              color: "#9ca3af",
            }}
          >
            Acesse o painel administrativo e a área de membros.
          </p>
        </div>

        {error && (
          <div
            style={{
              marginBottom: "0.75rem",
              padding: "0.75rem",
              borderRadius: "0.5rem",
              background: "rgba(127,29,29,0.2)",
              border: "1px solid rgba(248,113,113,0.4)",
              color: "#fecaca",
              fontSize: "0.85rem",
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "grid", gap: "0.75rem" }}
        >
          <div style={{ display: "grid", gap: "0.25rem" }}>
            <label
              htmlFor="email"
              style={{ fontSize: "0.85rem", color: "#e5e7eb" }}
            >
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "0.6rem 0.75rem",
                borderRadius: "0.5rem",
                border: "1px solid #374151",
                background: "#020617",
                color: "#e5e7eb",
                fontSize: "0.9rem",
                outline: "none",
              }}
            />
          </div>

          <div style={{ display: "grid", gap: "0.25rem" }}>
            <label
              htmlFor="password"
              style={{ fontSize: "0.85rem", color: "#e5e7eb" }}
            >
              Senha
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "0.6rem 0.75rem",
                borderRadius: "0.5rem",
                border: "1px solid #374151",
                background: "#020617",
                color: "#e5e7eb",
                fontSize: "0.9rem",
                outline: "none",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "0.5rem",
              width: "100%",
              padding: "0.7rem 1rem",
              borderRadius: "0.5rem",
              background:
                "linear-gradient(135deg, #0ea5e9, #6366f1, #4f46e5)",
              border: "none",
              color: "#f9fafb",
              fontWeight: 600,
              fontSize: "0.95rem",
              cursor: loading ? "default" : "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>

          <p
            style={{
              textAlign: "center",
              marginTop: "0.75rem",
              fontSize: "0.8rem",
              color: "#6b7280",
            }}
          >
            Ambiente restrito. Use seu e-mail cadastrado na plataforma.
          </p>
        </form>
      </div>
    </div>
  );
}
