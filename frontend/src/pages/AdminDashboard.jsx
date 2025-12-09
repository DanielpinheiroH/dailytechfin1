// frontend/src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from "react";
import { api } from "../services/api";

import { AdminUsersTab } from "../components/AdminUsersTab";
import { AdminMetricsTab } from "../components/AdminMetricsTab";
import { AdminPDFsTab } from "../components/AdminPDFsTab";
import { AdminLoginLogsTab } from "../components/AdminLoginLogsTab";
import { AdminMembersTab } from "../components/AdminMembersTab";
import { AdminViewsMetrics } from "../components/AdminViewsMetrics";
import { AdminDownloadsMetrics } from "../components/AdminDownloadsMetrics";
import { AdminArticlesTab } from "../components/AdminArticlesTab";

// ---------- Visão geral (mesma lógica que usávamos no App.jsx) ----------
function AdminOverviewTab() {
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchOverview() {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get("/admin/overview");
        if (!ignore) setOverview(data);
      } catch (err) {
        console.error("[AdminOverviewTab] Erro ao buscar overview:", err);
        if (!ignore) setError("Erro ao carregar visão geral.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchOverview();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Visão geral</h2>
        <p className="admin-card-subtitle">
          Resumo de usuários, artigos, downloads e views.
        </p>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {loading || !overview ? (
        <div className="admin-loading">Carregando métricas...</div>
      ) : (
        <div className="admin-grid-2">
          {/* Usuários */}
          <div className="admin-stat-card">
            <h3>Usuários</h3>
            <p className="admin-stat-main">{overview.users?.total ?? 0}</p>
            <p className="admin-stat-line">
              Admins: <strong>{overview.users?.admins ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Membros: <strong>{overview.users?.members ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Bloqueados: <strong>{overview.users?.blocked ?? 0}</strong>
            </p>
          </div>

          {/* Artigos */}
          <div className="admin-stat-card">
            <h3>Artigos</h3>
            <p className="admin-stat-main">{overview.articles?.total ?? 0}</p>
            <p className="admin-stat-line">
              Publicados:{" "}
              <strong>{overview.articles?.published ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Rascunhos:{" "}
              <strong>{overview.articles?.unpublished ?? 0}</strong>
            </p>
          </div>

          {/* Downloads */}
          <div className="admin-stat-card">
            <h3>Downloads</h3>
            <p className="admin-stat-main">
              {overview.downloads?.total_all_time ?? 0}
            </p>
            <p className="admin-stat-line">
              Últimos 30 dias:{" "}
              <strong>{overview.downloads?.last_30_days ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Últimos 7 dias:{" "}
              <strong>{overview.downloads?.last_7_days ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Hoje: <strong>{overview.downloads?.today ?? 0}</strong>
            </p>
          </div>

          {/* Views */}
          <div className="admin-stat-card">
            <h3>Views de artigos</h3>
            <p className="admin-stat-main">
              {overview.views?.total_all_time ?? 0}
            </p>
            <p className="admin-stat-line">
              Últimos 30 dias:{" "}
              <strong>{overview.views?.last_30_days ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Últimos 7 dias:{" "}
              <strong>{overview.views?.last_7_days ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Hoje: <strong>{overview.views?.today ?? 0}</strong>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Dashboard Admin ----------
export function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Visão geral" },
    { id: "articles", label: "Artigos" },
    { id: "users", label: "Usuários & permissões" },
    { id: "members", label: "Membros" },
    { id: "metrics", label: "Métricas" },
    { id: "pdfs", label: "PDFs" },
    { id: "downloads_detail", label: "Downloads detalhado" },
    { id: "views_detail", label: "Views detalhado" },
    { id: "login_logs", label: "Login logs" },
  ];

  let ActiveTabComponent = null;
  if (activeTab === "overview") ActiveTabComponent = AdminOverviewTab;
  if (activeTab === "articles") ActiveTabComponent = AdminArticlesTab;
  if (activeTab === "users") ActiveTabComponent = AdminUsersTab;
  if (activeTab === "members") ActiveTabComponent = AdminMembersTab;
  if (activeTab === "metrics") ActiveTabComponent = AdminMetricsTab;
  if (activeTab === "pdfs") ActiveTabComponent = AdminPDFsTab;
  if (activeTab === "downloads_detail") ActiveTabComponent = AdminDownloadsMetrics;
  if (activeTab === "views_detail") ActiveTabComponent = AdminViewsMetrics;
  if (activeTab === "login_logs") ActiveTabComponent = AdminLoginLogsTab;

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
              {user?.email
                ? `${user.email} · ${user.role}`
                : "Administrador"}
            </div>
          </div>
        </div>

        {onLogout && (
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
        )}
      </header>

      {/* Conteúdo */}
      <main
        style={{
          maxWidth: "1120px",
          margin: "0 auto",
          padding: "1.25rem 1.5rem 2rem",
        }}
      >
        {/* Atalhos em cards */}
        <section
          style={{
            marginBottom: "1.5rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "0.85rem",
          }}
        >
          {/* ... (resto dos cards exatamente como você já tinha) ... */}
          {/* para não encurtar demais aqui, mantive tudo igual ao seu código */}
          {/* === começo dos cards === */}

          {/* Visão geral */}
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

          {/* Artigos */}
          <button
            type="button"
            onClick={() => setActiveTab("articles")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "articles"
                  ? "1px solid rgba(129,140,248,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "articles"
                  ? "radial-gradient(circle at top left, rgba(129,140,248,0.25), #020617 70%)"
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
              Conteúdo
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Artigos
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              CRUD de artigos com segmentação, regra de acesso e PDFs anexos.
            </div>
          </button>

          {/* Usuários & permissões */}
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

          {/* Membros */}
          <button
            type="button"
            onClick={() => setActiveTab("members")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "members"
                  ? "1px solid rgba(132,204,22,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "members"
                  ? "radial-gradient(circle at top left, rgba(132,204,22,0.25), #020617 70%)"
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
              Comunidade
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Membros
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Foco em quem já está dentro da área de membros.
            </div>
          </button>

          {/* Métricas resumidas */}
          <button
            type="button"
            onClick={() => setActiveTab("metrics")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "metrics"
                  ? "1px solid rgba(56,189,248,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "metrics"
                  ? "radial-gradient(circle at top left, rgba(56,189,248,0.25), #020617 70%)"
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
              Métricas
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Desempenho
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Downloads, views e logins por período (resumo).
            </div>
          </button>

          {/* PDFs */}
          <button
            type="button"
            onClick={() => setActiveTab("pdfs")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "pdfs"
                  ? "1px solid rgba(249,115,22,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "pdfs"
                  ? "radial-gradient(circle at top left, rgba(249,115,22,0.25), #020617 70%)"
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
              Biblioteca
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              PDFs
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Gestão visual da biblioteca de PDFs.
            </div>
          </button>

          {/* Downloads detalhado */}
          <button
            type="button"
            onClick={() => setActiveTab("downloads_detail")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "downloads_detail"
                  ? "1px solid rgba(249,115,22,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "downloads_detail"
                  ? "radial-gradient(circle at top left, rgba(249,115,22,0.25), #020617 70%)"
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
              Métricas
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Downloads (detalhe)
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Lista completa de downloads com filtros avançados.
            </div>
          </button>

          {/* Views detalhado */}
          <button
            type="button"
            onClick={() => setActiveTab("views_detail")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "views_detail"
                  ? "1px solid rgba(147,51,234,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "views_detail"
                  ? "radial-gradient(circle at top left, rgba(147,51,234,0.25), #020617 70%)"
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
              Métricas
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Views (detalhe)
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Histórico de visualizações de artigos com filtros.
            </div>
          </button>

          {/* Login logs */}
          <button
            type="button"
            onClick={() => setActiveTab("login_logs")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "login_logs"
                  ? "1px solid rgba(236,72,153,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "login_logs"
                  ? "radial-gradient(circle at top left, rgba(236,72,153,0.25), #020617 70%)"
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
              Segurança
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Login logs
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Visualize tentativas de login, sucessos e falhas.
            </div>
          </button>
        </section>

        {/* Tabs “pill” */}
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

export default AdminDashboard;
