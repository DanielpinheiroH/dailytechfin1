// frontend/src/pages/AdminDashboard.jsx
import React, { useState } from "react";
import { AdminUsersTab } from "../components/AdminUsersTab";
import { AdminMetricsTab } from "../components/AdminMetricsTab";
import { AdminOverviewTab } from "../components/AdminOverviewTab"; // vamos extrair já já

export function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Visão geral" },
    { id: "users", label: "Usuários" },
    { id: "metrics", label: "Métricas" },
  ];

  let ActiveTabComponent = null;
  if (activeTab === "overview") ActiveTabComponent = AdminOverviewTab;
  if (activeTab === "users") ActiveTabComponent = AdminUsersTab;
  if (activeTab === "metrics") ActiveTabComponent = AdminMetricsTab;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#020617",
        color: "#e5e7eb",
      }}
    >
      {/* Topbar */}
      <header
        style={{
          borderBottom: "1px solid #1f2937",
          padding: "0.75rem 1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background:
            "radial-gradient(circle at top left, #0f172a, #020617 50%)",
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              width: "2rem",
              height: "2rem",
              borderRadius: "999px",
              background:
                "radial-gradient(circle at 30% 30%, #38bdf8 0, #0ea5e9 40%, #0f172a 90%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.9rem",
              fontWeight: 700,
              boxShadow: "0 0 18px rgba(56,189,248,0.4)",
            }}
          >
            D
          </div>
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
              Painel Admin
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              {user.email} · {user.role}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          style={{
            padding: "0.45rem 0.9rem",
            borderRadius: "999px",
            border: "1px solid #ef4444",
            background: "transparent",
            color: "#fecaca",
            fontSize: "0.8rem",
            cursor: "pointer",
          }}
        >
          Sair
        </button>
      </header>

      {/* Conteúdo */}
      <main
        style={{
          maxWidth: "1120px",
          margin: "0 auto",
          padding: "1.25rem 1.5rem 2rem",
        }}
      >
        {/* Atalhos em cards (botões divididos) */}
        <section
          style={{
            marginBottom: "1.5rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "0.85rem",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "overview"
                  ? "1px solid rgba(59,130,246,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "overview"
                  ? "radial-gradient(circle at top left, rgba(59,130,246,0.25), #020617 70%)"
                  : "#020617",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                fontSize: "0.8rem",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#9ca3af",
                marginBottom: "0.15rem",
              }}
            >
              Painel
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Visão geral
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Resumo rápido de usuários, artigos, downloads e views.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("users")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "users"
                  ? "1px solid rgba(34,197,94,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "users"
                  ? "radial-gradient(circle at top left, rgba(34,197,94,0.25), #020617 70%)"
                  : "#020617",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                fontSize: "0.8rem",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#9ca3af",
                marginBottom: "0.15rem",
              }}
            >
              Acesso
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Usuários & permissões
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Gerencie membros, admins e bloqueios da plataforma.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("metrics")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "metrics"
                  ? "1px solid rgba(234,179,8,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "metrics"
                  ? "radial-gradient(circle at top left, rgba(234,179,8,0.25), #020617 70%)"
                  : "#020617",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                fontSize: "0.8rem",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#9ca3af",
                marginBottom: "0.15rem",
              }}
            >
              Análises
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Métricas
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Resumo de downloads, views e logins por período.
            </div>
          </button>
        </section>

        {/* Tabs “pílulas” abaixo dos cards, só pra organização visual */}
        <div
          style={{
            display: "inline-flex",
            padding: "0.25rem",
            borderRadius: "999px",
            background: "#020617",
            border: "1px solid #1f2937",
            marginBottom: "1.25rem",
          }}
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: "0.35rem 0.9rem",
                  borderRadius: "999px",
                  border: "none",
                  fontSize: "0.85rem",
                  cursor: "pointer",
                  background: isActive ? "#0f172a" : "transparent",
                  color: isActive ? "#e5e7eb" : "#6b7280",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {ActiveTabComponent ? <ActiveTabComponent /> : null}
      </main>
    </div>
  );
}
