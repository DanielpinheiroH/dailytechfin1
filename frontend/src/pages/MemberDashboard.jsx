// frontend/src/pages/MemberDashboard.jsx
import React, { useState } from "react";
import { MemberDownloadsPanel } from "../components/MemberDownloadsPanel";
import { MemberPdfsLibraryPanel } from "../components/MemberPdfsLibraryPanel";
import { MemberStatsPanel } from "../components/MemberStatsPanel";
import { MemberProfilePanel } from "../components/MemberProfilePanel";

export function MemberDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Visão geral" },
    { id: "downloads", label: "Histórico de downloads" },
    { id: "library", label: "Biblioteca de PDFs" },
    { id: "stats", label: "Estatísticas" },
    { id: "profile", label: "Perfil" },
  ];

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

      {/* Conteúdo principal */}
      <main
        style={{
          flex: 1,
          maxWidth: "960px",
          margin: "0 auto",
          padding: "1.5rem",
        }}
      >
        {/* Herozinho / boas-vindas */}
        <section
          style={{
            borderRadius: "0.75rem",
            border: "1px solid #1f2937",
            background:
              "radial-gradient(circle at top, rgba(37,99,235,0.12), #020617 55%)",
            padding: "1.5rem",
            marginBottom: "1.25rem",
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
            Bem-vindo à sua área exclusiva do DailyTechFin. Aqui você acompanha
            seus downloads, acessa a biblioteca de PDFs, visualiza estatísticas
            de uso da plataforma e gerencia seus dados de perfil.
          </p>
          <p
            style={{
              fontSize: "0.85rem",
              color: "#6b7280",
            }}
          >
            Toda a parte de tracking já está funcionando no backend — downloads,
            visualizações e logins — agora estamos trazendo essas informações
            pra esse painel, junto com configurações da sua conta.
          </p>
        </section>

        {/* Atalhos em cards (tipo os do admin) */}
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
              Resumo rápido da sua conta.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("downloads")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "downloads"
                  ? "1px solid rgba(34,197,94,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "downloads"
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
              Conteúdos
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Histórico de downloads
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Veja tudo o que você já baixou.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("library")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "library"
                  ? "1px solid rgba(249,115,22,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "library"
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
              PDFs disponíveis
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Encontre e baixe os materiais liberados pra você.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("stats")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "stats"
                  ? "1px solid rgba(236,72,153,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "stats"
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
              Insights
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Estatísticas
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Veja um resumo de como você usa a plataforma.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            style={{
              textAlign: "left",
              padding: "0.9rem 1rem",
              borderRadius: "0.9rem",
              border:
                activeTab === "profile"
                  ? "1px solid rgba(59,130,246,0.7)"
                  : "1px solid #1f2937",
              background:
                activeTab === "profile"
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
              Conta
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.15rem",
              }}
            >
              Perfil
            </div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Ajuste seu nome e altere sua senha.
            </div>
          </button>
        </section>

        {/* Tabs “pill” igual no Admin */}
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

        {/* Conteúdo da aba */}
        {activeTab === "overview" && (
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">Visão geral</h2>
              <p className="admin-card-subtitle">
                Um resumo simples da sua área de membro. Aos poucos vamos
                trazendo mais dados pra cá.
              </p>
            </div>
            <div style={{ padding: "0.75rem 1rem 1rem" }}>
              <p
                style={{
                  fontSize: "0.9rem",
                  color: "#9ca3af",
                  marginBottom: "0.5rem",
                }}
              >
                Já estão disponíveis:
              </p>
              <ul
                style={{
                  fontSize: "0.85rem",
                  color: "#9ca3af",
                  paddingLeft: "1rem",
                  listStyle: "disc",
                }}
              >
                <li>Histórico completo de downloads</li>
                <li>Biblioteca com PDFs liberados pra sua conta</li>
                <li>
                  Estatísticas básicas de uso (quantos downloads, dias ativos,
                  segmentos mais consumidos)
                </li>
                <li>Gestão de perfil e alteração de senha</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === "downloads" && <MemberDownloadsPanel />}

        {activeTab === "library" && <MemberPdfsLibraryPanel />}

        {activeTab === "stats" && <MemberStatsPanel />}

        {activeTab === "profile" && <MemberProfilePanel />}
      </main>
    </div>
  );
}
