// frontend/src/pages/LoginPage.jsx
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

export function LoginPage({
  onLogin,
  redirectTo = "/member",
  mode = "member", // "member" | "admin"
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // se veio de uma rota protegida, respeita o "from" (exceto no modo admin,
  // onde a gente quer garantir que vá para /admin)
  const effectiveRedirect =
    mode === "admin"
      ? redirectTo || "/admin"
      : location.state?.from || redirectTo || "/member";

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 🔐 Ajuste aqui se o endpoint for outro:
      // ex: "/login" ou "/auth/signin"
      const { data } = await api.post("/auth/login", {
        email,
        password,
      });

      // Tentamos ser flexíveis com a resposta da API:
      // - token pode vir como token ou access_token
      // - user pode vir como user ou no próprio data
      const token = data.token || data.access_token;
      const user = data.user || data.usuario || data.user_data || null;

      if (!token) {
        throw new Error(
          "A resposta da API não retornou o token de autenticação."
        );
      }

      // salva token globalmente (já usado no AppRoot também)
      setAuthToken(token);

      // se a resposta não trouxe o usuário, ainda assim podemos logar,
      // mas ideal é a API já mandar
      const payload = { token, user };

      // se for modo admin e o user não for admin, barra
      if (mode === "admin" && user && user.role !== "admin") {
        setError("Este usuário não possui permissão de administrador.");
        setLoading(false);
        // limpa token se não for admin
        setAuthToken(null);
        return;
      }

      // avisa o AppRoot sobre o login
      if (onLogin) {
        onLogin(payload);
      }

      // redireciona para a rota desejada
      navigate(effectiveRedirect, { replace: true });
    } catch (err) {
      console.error("[LoginPage] Erro ao fazer login:", err);
      const apiError =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.message ||
        "Não foi possível entrar. Verifique suas credenciais.";
      setError(apiError);
      setLoading(false);
    }
  }

  const isAdminMode = mode === "admin";

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem 1.25rem 2.5rem",
        background:
          "radial-gradient(circle at top, #1d4ed8 0, #020617 50%, #020617 100%)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          borderRadius: "0.9rem",
          border: "1px solid #1f2937",
          background:
            "linear-gradient(145deg, rgba(15,23,42,0.98), rgba(15,23,42,0.92))",
          padding: "1.5rem 1.5rem 1.75rem",
          boxShadow: "0 18px 45px rgba(15,23,42,0.9)",
          color: "#e5e7eb",
        }}
      >
        {/* Cabeçalho */}
        <div style={{ marginBottom: "1.25rem" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              marginBottom: "0.75rem",
            }}
          >
            <div
              style={{
                width: "1.9rem",
                height: "1.9rem",
                borderRadius: "0.65rem",
                background:
                  "radial-gradient(circle at top left, #22c55e, #1d4ed8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 12px 30px rgba(15,23,42,0.9)",
              }}
            >
              <span
                style={{
                  fontSize: "0.9rem",
                  fontWeight: 800,
                  color: "#0b1120",
                }}
              >
                D
              </span>
            </div>
            <div>
              <div
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  letterSpacing: "-0.03em",
                }}
              >
                DailyTechFin
              </div>
              <div
                style={{
                  fontSize: "0.7rem",
                  color: "#9ca3af",
                }}
              >
                {isAdminMode
                  ? "Acesso restrito ao painel administrativo"
                  : "Entre para acessar a área de membros"}
              </div>
            </div>
          </div>

          <h1
            style={{
              fontSize: "1.25rem",
              margin: 0,
              marginBottom: "0.35rem",
              letterSpacing: "-0.03em",
            }}
          >
            {isAdminMode ? "Login de administrador" : "Fazer login"}
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: "0.85rem",
              color: "#9ca3af",
            }}
          >
            Use seu e-mail e senha cadastrados para entrar.
          </p>
        </div>

        {/* Estado de erro */}
        {error && (
          <div
            style={{
              marginBottom: "0.75rem",
              padding: "0.6rem 0.7rem",
              borderRadius: "0.6rem",
              background: "rgba(127,29,29,0.35)",
              border: "1px solid rgba(248,113,113,0.6)",
              fontSize: "0.8rem",
              color: "#fecaca",
            }}
          >
            {error}
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "0.75rem" }}>
            <label
              htmlFor="email"
              style={{
                display: "block",
                marginBottom: "0.3rem",
                fontSize: "0.8rem",
              }}
            >
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "0.45rem 0.6rem",
                borderRadius: "0.5rem",
                border: "1px solid #374151",
                backgroundColor: "#020617",
                color: "#e5e7eb",
                fontSize: "0.9rem",
              }}
              placeholder="seuemail@exemplo.com"
            />
          </div>

          <div style={{ marginBottom: "0.9rem" }}>
            <label
              htmlFor="password"
              style={{
                display: "block",
                marginBottom: "0.3rem",
                fontSize: "0.8rem",
              }}
            >
              Senha
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete={isAdminMode ? "current-password" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "0.45rem 0.6rem",
                borderRadius: "0.5rem",
                border: "1px solid #374151",
                backgroundColor: "#020617",
                color: "#e5e7eb",
                fontSize: "0.9rem",
              }}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              marginTop: "0.25rem",
              padding: "0.5rem 0.8rem",
              borderRadius: "999px",
              border: "1px solid #22c55e",
              background: loading
                ? "rgba(34,197,94,0.12)"
                : "rgba(34,197,94,0.2)",
              color: "#bbf7d0",
              fontSize: "0.9rem",
              cursor: loading ? "default" : "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.4rem",
              transition:
                "background-color 0.15s ease, box-shadow 0.15s ease, transform 0.08s ease",
            }}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        {/* Extra (opcional) */}
        {!isAdminMode && (
          <p
            style={{
              marginTop: "0.9rem",
              fontSize: "0.8rem",
              color: "#6b7280",
            }}
          >
            Em breve: cadastro aberto para novos membros diretamente pela
            plataforma. Por enquanto, o acesso é liberado manualmente.
          </p>
        )}
      </div>
    </div>
  );
}

export default LoginPage;
