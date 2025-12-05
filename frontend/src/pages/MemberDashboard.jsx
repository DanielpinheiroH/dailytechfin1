// frontend/src/pages/MemberDashboard.jsx
import React from "react";

export function MemberDashboard({ user, onLogout }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#020617",
        color: "#e5e7eb",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          borderBottom: "1px solid #1f2937",
          padding: "0.75rem 1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background:
            "radial-gradient(circle at top left, #0f172a, #020617 50%)",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "0.9rem",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#9ca3af",
            }}
          >
            Área do membro
          </div>
          <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
            {user.email}
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          style={{
            padding: "0.45rem 0.9rem",
            borderRadius: "999px",
            border: "1px solid #4b5563",
            background: "transparent",
            color: "#e5e7eb",
            fontSize: "0.8rem",
            cursor: "pointer",
          }}
        >
          Sair
        </button>
      </header>

      <main
        style={{
          flex: 1,
          maxWidth: "960px",
          margin: "0 auto",
          padding: "1.5rem",
        }}
      >
        <div
          style={{
            borderRadius: "0.75rem",
            border: "1px solid #1f2937",
            background:
              "radial-gradient(circle at top, rgba(37,99,235,0.12), #020617 55%)",
            padding: "1.5rem",
          }}
        >
          <h2
            style={{
              fontSize: "1.15rem",
              fontWeight: 600,
              marginBottom: "0.5rem",
            }}
          >
            Olá, {user.name || "membro"} 👋
          </h2>
          <p
            style={{
              fontSize: "0.9rem",
              color: "#9ca3af",
              marginBottom: "0.75rem",
            }}
          >
            Em breve aqui entra a área de downloads, histórico e recomendações
            personalizadas.
          </p>
          <p style={{ fontSize: "0.85rem", color: "#6b7280" }}>
            No backend, todo tracking de downloads e visualizações já está
            pronto. Agora é só conectar essa visão com as rotas{" "}
            <code>/member/downloads</code> e <code>/member/stats</code>.
          </p>
        </div>
      </main>
    </div>
  );
}
