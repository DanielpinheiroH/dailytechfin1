// src/App.jsx
import React, { useEffect, useState } from "react";
import api from "./services/api";
import { AdminOverview } from "./components/AdminOverview";
import { AdminDownloadsMetrics } from "./components/AdminDownloadsMetrics";
import { AdminViewsMetrics } from "./components/AdminViewsMetrics";
import { AdminLoginsMetrics } from "./components/AdminLoginsMetrics";

function App() {
  const [email, setEmail] = useState("admin@dailytechfin.com"); // facilita dev
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [user, setUser] = useState(null);

  // aba escolhida no painel admin
  const [adminTab, setAdminTab] = useState("overview"); // overview | downloads | views | logins

  // Ao carregar, tenta recuperar usuário do localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem("dailytechfin_token");
    const storedUser = localStorage.getItem("dailytechfin_user");

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch {
        localStorage.removeItem("dailytechfin_token");
        localStorage.removeItem("dailytechfin_user");
      }
    }
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", { email, password });

      const token = data.token;
      const userData = data.user;

      localStorage.setItem("dailytechfin_token", token);
      localStorage.setItem("dailytechfin_user", JSON.stringify(userData));

      setUser(userData);
      setPassword("");
    } catch (err) {
      console.error("Erro ao fazer login:", err);
      const apiError = err?.response?.data?.error;
      setErrorMsg(
        apiError || "Falha ao fazer login. Verifique suas credenciais."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("dailytechfin_token");
    localStorage.removeItem("dailytechfin_user");
    setUser(null);
    setAdminTab("overview");
  }

  // Se estiver logado, mostra painel
  if (user) {
    const isAdmin = user.role === "admin";

    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "stretch",
          justifyContent: "center",
          background: "#020617",
          color: "#e5e7eb",
          fontFamily:
            "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          padding: "1.5rem 0.75rem",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1080,
            padding: "1.5rem",
            borderRadius: "0.75rem",
            background: "#020617",
            border: "1px solid #1f2937",
            boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 600,
                  marginBottom: "0.25rem",
                }}
              >
                DailyTechFin – Painel {isAdmin ? "Admin" : "Membro"}
              </h1>
              <p style={{ fontSize: "0.9rem", color: "#9ca3af" }}>
                Logado como{" "}
                <strong>{user.name || user.email}</strong> ({user.role}).
              </p>
            </div>

            <button
              onClick={handleLogout}
              style={{
                height: 40,
                padding: "0 1rem",
                borderRadius: "0.5rem",
                border: "none",
                background: "#ef4444",
                color: "#f9fafb",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Sair
            </button>
          </div>

          {/* Navegação interna do painel admin */}
          {isAdmin && (
            <div
              style={{
                display: "flex",
                gap: "0.5rem",
                marginBottom: "1rem",
                borderBottom: "1px solid #111827",
                paddingBottom: "0.5rem",
              }}
            >
              <AdminTabButton
                active={adminTab === "overview"}
                onClick={() => setAdminTab("overview")}
              >
                Visão geral
              </AdminTabButton>

              <AdminTabButton
                active={adminTab === "downloads"}
                onClick={() => setAdminTab("downloads")}
              >
                Downloads
              </AdminTabButton>

              <AdminTabButton
                active={adminTab === "views"}
                onClick={() => setAdminTab("views")}
              >
                Views
              </AdminTabButton>

              <AdminTabButton
                active={adminTab === "logins"}
                onClick={() => setAdminTab("logins")}
              >
                Logins
              </AdminTabButton>
            </div>
          )}

          {/* Conteúdo principal */}
          {isAdmin ? (
            <>
              {adminTab === "overview" && <AdminOverview />}
              {adminTab === "downloads" && <AdminDownloadsMetrics />}
              {adminTab === "views" && <AdminViewsMetrics />}
              {adminTab === "logins" && <AdminLoginsMetrics />}
            </>
          ) : (
            <div
              style={{
                marginTop: "1rem",
                padding: "1rem",
                borderRadius: "0.75rem",
                background: "#0b1120",
                border: "1px solid #1f2937",
              }}
            >
              <h2 style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>
                Área de membro
              </h2>
              <p style={{ fontSize: "0.85rem", color: "#9ca3af" }}>
                Em breve aqui você verá seus downloads, estatísticas pessoais e
                recomendações de conteúdo.
              </p>
            </div>
          )}

          <p
            style={{
              fontSize: "0.75rem",
              color: "#6b7280",
              marginTop: "1.5rem",
            }}
          >
            Esta interface ainda é um esqueleto técnico. A cada etapa vamos
            plugando as telas de gestão de artigos, PDFs, métricas e membros.
          </p>
        </div>
      </div>
    );
  }

  // Se NÃO estiver logado, mostra a tela de login
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#020617",
        color: "#e5e7eb",
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          padding: "2rem",
          borderRadius: "0.75rem",
          background: "#020617",
          border: "1px solid #1f2937",
          boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
        }}
      >
        <h1
          style={{
            fontSize: "1.5rem",
            fontWeight: 600,
            marginBottom: "0.5rem",
          }}
        >
          DailyTechFin – Login
        </h1>
        <p
          style={{
            fontSize: "0.9rem",
            color: "#9ca3af",
            marginBottom: "1.5rem",
          }}
        >
          Acesse o painel de administração de artigos, PDFs e métricas.
        </p>

        {errorMsg && (
          <div
            style={{
              background: "#7f1d1d",
              color: "#fecaca",
              padding: "0.75rem",
              borderRadius: "0.5rem",
              marginBottom: "1rem",
              fontSize: "0.85rem",
            }}
          >
            {errorMsg}
          </div>
        )}

        <form
          onSubmit={handleLogin}
          style={{ display: "grid", gap: "0.75rem" }}
        >
          <div style={{ display: "grid", gap: "0.25rem" }}>
            <label htmlFor="email" style={{ fontSize: "0.85rem" }}>
              E-mail
            </label>
            <input
              id="email"
              type="email"
              value={email}
              autoComplete="username"
              onChange={(e) => setEmail(e.target.value)}
              style={{
                padding: "0.75rem",
                borderRadius: "0.375rem",
                border: "1px solid #374151",
                background: "#020617",
                color: "#e5e7eb",
              }}
            />
          </div>

          <div style={{ display: "grid", gap: "0.25rem" }}>
            <label htmlFor="password" style={{ fontSize: "0.85rem" }}>
              Senha
            </label>
            <input
              id="password"
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: "0.75rem",
                borderRadius: "0.375rem",
                border: "1px solid #374151",
                background: "#020617",
                color: "#e5e7eb",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "0.5rem",
              padding: "0.75rem",
              borderRadius: "0.375rem",
              border: "none",
              background: loading ? "#4b5563" : "#ef4444",
              color: "#f9fafb",
              fontWeight: 600,
              cursor: loading ? "default" : "pointer",
              transition: "background 0.15s",
            }}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}

function AdminTabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "0.4rem 0.9rem",
        borderRadius: "999px",
        border: active ? "1px solid #ef4444" : "1px solid #1f2937",
        background: active ? "#7f1d1d" : "#020617",
        color: active ? "#fecaca" : "#e5e7eb",
        fontSize: "0.8rem",
        fontWeight: active ? 600 : 500,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

export default App;
