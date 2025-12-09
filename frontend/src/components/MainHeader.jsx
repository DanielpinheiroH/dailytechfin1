// frontend/src/components/MainHeader.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

// simples helper de badge do idioma
const langButtonBase = {
  borderRadius: 999,
  padding: "0.2rem 0.7rem",
  fontSize: "0.75rem",
  border: "1px solid transparent",
  background: "transparent",
  color: "#e5e7eb",
  cursor: "pointer",
  transition:
    "background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease",
};

function LangButton({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        ...langButtonBase,
        borderColor: active ? "#22c55e" : "rgba(148,163,184,0.6)",
        background: active ? "rgba(34,197,94,0.12)" : "rgba(15,23,42,0.9)",
        color: active ? "#bbf7d0" : "#e5e7eb",
      }}
    >
      {label}
    </button>
  );
}

/**
 * Header principal público do DailyTechFin
 *
 * Props esperadas:
 * - currentLang: "pt" | "en" | "es"
 * - onChangeLang: (lang) => void
 * - user: objeto do usuário autenticado (ou null)
 */
export function MainHeader({ currentLang = "pt", onChangeLang, user }) {
  const location = useLocation();
  const navigate = useNavigate();

  const pathname = location.pathname;

  function go(path) {
    if (pathname !== path) {
      navigate(path);
    }
  }

  const isAdmin = user?.role === "admin";
  const isMember = user?.role === "member" || user?.role === "user";

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        backdropFilter: "blur(18px)",
        background:
          "linear-gradient(to bottom, rgba(2,6,23,0.96), rgba(2,6,23,0.9))",
        borderBottom: "1px solid rgba(15,23,42,0.9)",
      }}
    >
      {/* Barra principal */}
      <div
        style={{
          maxWidth: "1120px",
          margin: "0 auto",
          padding: "0.75rem 1.25rem 0.7rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        {/* Lado esquerdo: logo + navegação */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1.5rem",
            minWidth: 0,
          }}
        >
          {/* Logo / marca */}
          <button
            type="button"
            onClick={() => go("/")}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              cursor: "pointer",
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
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
              }}
            >
              <span
                style={{
                  fontSize: "1rem",
                  fontWeight: 700,
                  letterSpacing: "-0.04em",
                  color: "#f9fafb",
                }}
              >
                DailyTechFin
              </span>
              <span
                style={{
                  fontSize: "0.7rem",
                  color: "#9ca3af",
                }}
              >
                Inteligência em Finanças &amp; Tecnologia
              </span>
            </div>
          </button>

          {/* Navegação principal */}
          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              fontSize: "0.8rem",
              color: "#e5e7eb",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => go("/")}
              style={{
                border: "none",
                background: "transparent",
                padding: "0.25rem 0.5rem",
                borderRadius: 999,
                cursor: "pointer",
                color:
                  pathname === "/" ? "#e5e7eb" : "rgba(209,213,219,0.85)",
                background:
                  pathname === "/"
                    ? "rgba(15,23,42,0.9)"
                    : "transparent",
              }}
            >
              Artigos públicos
            </button>

            <button
              type="button"
              onClick={() => go("/member")}
              style={{
                border: "none",
                background: "transparent",
                padding: "0.25rem 0.5rem",
                borderRadius: 999,
                cursor: "pointer",
                color:
                  pathname.startsWith("/member") || pathname === "/login"
                    ? "#e5e7eb"
                    : "rgba(209,213,219,0.85)",
                background:
                  pathname.startsWith("/member") || pathname === "/login"
                    ? "rgba(15,23,42,0.9)"
                    : "transparent",
              }}
            >
              Área do membro
            </button>

            <button
              type="button"
              onClick={() => go("/donate")}
              style={{
                border: "none",
                background: "transparent",
                padding: "0.25rem 0.5rem",
                borderRadius: 999,
                cursor: "pointer",
                color:
                  pathname === "/donate"
                    ? "#e5e7eb"
                    : "rgba(209,213,219,0.85)",
                background:
                  pathname === "/donate"
                    ? "rgba(15,23,42,0.9)"
                    : "transparent",
              }}
            >
              Doação
            </button>
          </nav>
        </div>

        {/* Lado direito: membros + admin */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          {/* Botão de doação mais destacado */}
          <button
            type="button"
            onClick={() => go("/donate")}
            className="admin-button-primary"
            style={{
              borderRadius: 999,
              padding: "0.3rem 0.9rem",
              fontSize: "0.8rem",
              borderColor: "#22c55e",
              background: "rgba(34,197,94,0.16)",
              color: "#bbf7d0",
            }}
          >
            Apoiar o projeto
          </button>

          {/* Login / perfil rápido */}
          {isMember && !isAdmin && (
            <button
              type="button"
              onClick={() => go("/member")}
              className="admin-button-secondary"
              style={{ fontSize: "0.8rem" }}
            >
              Meu painel
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => go("/admin")}
              className="admin-button-secondary"
              style={{
                fontSize: "0.8rem",
                borderColor: "#38bdf8",
                color: "#e0f2fe",
              }}
            >
              Admin
            </button>
          )}

          {!user && (
            <button
              type="button"
              onClick={() => go("/login")}
              className="admin-button-ghost"
              style={{ fontSize: "0.8rem" }}
            >
              Entrar
            </button>
          )}
        </div>
      </div>

      {/* Subheader: idiomas */}
      <div
        style={{
          borderTop: "1px solid rgba(15,23,42,0.9)",
          borderBottom: "1px solid rgba(15,23,42,0.9)",
          background:
            "linear-gradient(to right, rgba(15,23,42,0.98), rgba(30,64,175,0.25))",
        }}
      >
        <div
          style={{
            maxWidth: "1120px",
            margin: "0 auto",
            padding: "0.4rem 1.25rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            fontSize: "0.75rem",
          }}
        >
          <div
            style={{
              color: "#9ca3af",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                width: "0.35rem",
                height: "0.35rem",
                borderRadius: "999px",
                background: "#22c55e",
              }}
            />
            <span>Versão pública do painel DailyTechFin.</span>
            <span style={{ opacity: 0.8 }}>
              Conteúdos avançados ficam liberados na área de membros.
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              flexWrap: "wrap",
            }}
          >
            <span style={{ color: "#9ca3af" }}>Idioma:</span>
            <LangButton
              label="PT"
              active={currentLang === "pt"}
              onClick={() => onChangeLang?.("pt")}
            />
            <LangButton
              label="EN"
              active={currentLang === "en"}
              onClick={() => onChangeLang?.("en")}
            />
            <LangButton
              label="ES"
              active={currentLang === "es"}
              onClick={() => onChangeLang?.("es")}
            />
          </div>
        </div>
      </div>
    </header>
  );
}

export default MainHeader;
