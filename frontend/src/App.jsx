// frontend/src/App.jsx
import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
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

// Pequeno wrapper pra proteger rotas
function ProtectedRoute({ user, requiredRole, children }) {
  const location = useLocation();

  if (!user) {
    // não logado → manda pro login, guardando de onde veio
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    // logado, mas perfil errado → manda pro painel dele
    if (user.role === "admin") {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/member" replace />;
  }

  return children;
}

export default function App() {
  const [authLoading, setAuthLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(null);

  useEffect(() => {
    async function bootstrap() {
      const storedToken = getAuthToken();
      const storedUser = localStorage.getItem("dailytech_user");

      if (!storedToken) {
        setAuthLoading(false);
        return;
      }

      try {
        setTokenState(storedToken);
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
        const { data } = await api.get("/auth/me");
        if (data?.user) {
          setUser(data.user);
          localStorage.setItem("dailytech_user", JSON.stringify(data.user));
        }
      } catch (err) {
        console.error("[App] erro em /auth/me:", err);
        clearAuthToken();
        localStorage.removeItem("dailytech_user");
        setTokenState(null);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }

    bootstrap();
  }, []);

  async function handleLogin({ email, password }) {
    try {
      setLoginError("");
      setLoginLoading(true);
      const { data } = await api.post("/auth/login", { email, password });

      const newToken = data.token;
      const newUser = data.user;

      setAuthToken(newToken);
      localStorage.setItem("dailytech_user", JSON.stringify(newUser));

      setTokenState(newToken);
      setUser(newUser);
    } catch (err) {
      console.error("[App] erro ao logar:", err);
      const msg =
        err?.response?.data?.error ||
        "Não foi possível entrar. Verifique e-mail/senha.";
      setLoginError(msg);
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    clearAuthToken();
    localStorage.removeItem("dailytech_user");
    setTokenState(null);
    setUser(null);
  }

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#020617",
          color: "#e5e7eb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.95rem",
        }}
      >
        Carregando...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route
          path="/login"
          element={
            token && user ? (
              // já logado → manda pro painel correto
              <Navigate
                to={user.role === "admin" ? "/admin" : "/member"}
                replace
              />
            ) : (
              <LoginPage
                onLogin={handleLogin}
                loading={loginLoading}
                error={loginError}
              />
            )
          }
        />

        {/* Admin */}
        <Route
          path="/admin"
          element=
          {
            <ProtectedRoute user={user} requiredRole="admin">
              <AdminDashboard user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Membro */}
        <Route
          path="/member"
          element={
            <ProtectedRoute user={user} requiredRole="member">
              <MemberDashboard user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Rota raiz e fallback */}
        <Route
          path="/"
          element={
            token && user ? (
              <Navigate
                to={user.role === "admin" ? "/admin" : "/member"}
                replace
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="*"
          element={
            <Navigate
              to={
                token && user
                  ? user.role === "admin"
                    ? "/admin"
                    : "/member"
                  : "/login"
              }
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
