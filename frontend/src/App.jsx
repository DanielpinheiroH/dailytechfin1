// frontend/src/App.jsx
import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import {
  api,
  setAuthToken,
  clearAuthToken,
  getAuthToken,
} from "./services/api";

import { LoginPage } from "./pages/LoginPage";
import { AdminDashboard } from "./pages/AdminDashboard";
import { MemberDashboard } from "./pages/MemberDashboard";
import { PublicArticlesPage } from "./pages/PublicArticlesPage";
import { MainHeader } from "./components/MainHeader";

// 👉 IMPORTA A TELA DE CRIAÇÃO DE ARTIGO
import { AdminArticleCreatePage } from "./pages/AdminArticleCreatePage";

// Componente especial pra rota /admin (dashboard principal)
function AdminRoute({ user, onLoggedIn, onLogout }) {
  // Se já está logado como admin → dashboard
  if (user && user.role === "admin") {
    return <AdminDashboard user={user} onLogout={onLogout} />;
  }

  // Se não está logado como admin → usa LoginPage,
  // mas depois de logar redireciona de volta pra /admin
  return <LoginPage mode="admin" onLogin={onLoggedIn} redirectTo="/admin" />;
}

export function AppRoot() {
  const [user, setUser] = useState(null);
  const [lang, setLang] = useState("pt");
  const [checkingSession, setCheckingSession] = useState(true);

  // tenta restaurar sessão pelo token salvo
  useEffect(() => {
    async function bootstrap() {
      const token = getAuthToken();
      if (!token) {
        setCheckingSession(false);
        return;
      }
      try {
        setAuthToken(token);
        const { data } = await api.get("/auth/me");
        setUser(data);
      } catch (err) {
        console.error("[App] Erro ao restaurar sessão:", err);
        clearAuthToken();
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    }
    bootstrap();
  }, []);

  function handleLoginSuccess(payload) {
    // aqui assumo que LoginPage chama onLogin({ token, user })
    if (payload?.token) {
      setAuthToken(payload.token);
    }
    if (payload?.user) {
      setUser(payload.user);
    }
  }

  function handleLogout() {
    clearAuthToken();
    setUser(null);
  }

  if (checkingSession) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#e5e7eb",
        }}
      >
        Carregando sessão...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <MainHeader
        currentLang={lang}
        onChangeLang={setLang}
        user={user}
        onLogout={handleLogout}
      />

      <main
        style={{
          minHeight: "100vh",
        }}
      >
        <Routes>
          {/* página pública principal */}
          <Route path="/" element={<PublicArticlesPage />} />

          {/* login "geral" (membro / admin) */}
          <Route
            path="/login"
            element={
              <LoginPage
                onLogin={handleLoginSuccess}
                redirectTo="/member"
              />
            }
          />

          {/* rota do admin: se não for admin → mostra login aqui mesmo */}
          <Route
            path="/admin"
            element={
              <AdminRoute
                user={user}
                onLoggedIn={handleLoginSuccess}
                onLogout={handleLogout}
              />
            }
          />

          {/* ✅ NOVA ROTA: tela dedicada de criação de artigo */}
          <Route
            path="/admin/articles/new"
            element={
              user && user.role === "admin" ? (
                <AdminArticleCreatePage user={user} onLogout={handleLogout} />
              ) : (
                // se não for admin, manda pra /admin, que resolve login/permissão
                <Navigate to="/admin" replace />
              )
            }
          />

          {/* área de membros:
              - se não tiver user → vai pro login
              - se for admin → manda pro /admin
              - se for member → MemberDashboard */}
          <Route
            path="/member"
            element={
              !user ? (
                <Navigate to="/login" replace />
              ) : user.role !== "member" ? (
                <Navigate to="/admin" replace />
              ) : (
                <MemberDashboard user={user} onLogout={handleLogout} />
              )
            }
          />

          {/* rota placeholder para doação */}
          <Route
            path="/donate"
            element={
              <div
                style={{
                  maxWidth: "720px",
                  margin: "2rem auto",
                  padding: "1.5rem 1.25rem 2.5rem",
                  color: "#e5e7eb",
                }}
              >
                <h1
                  style={{
                    fontSize: "1.5rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  Apoie o DailyTechFin
                </h1>
                <p
                  style={{
                    fontSize: "0.95rem",
                    color: "#9ca3af",
                    marginBottom: "1rem",
                  }}
                >
                  Aqui você pode colocar o link do seu gateway de pagamento
                  (PicPay, Stripe, PayPal, etc.) ou instruções de doação.
                </p>
                <p
                  style={{
                    fontSize: "0.9rem",
                    color: "#9ca3af",
                  }}
                >
                  Depois a gente transforma essa tela em uma landing de doação
                  mais bonita, com QR code e planos sugeridos.
                </p>
              </div>
            }
          />

          {/* fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default AppRoot;
