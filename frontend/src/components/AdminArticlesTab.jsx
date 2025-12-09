// frontend/src/components/AdminArticlesTab.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

// estilos básicos reaproveitados
const cardStyle = {
  borderRadius: "0.75rem",
  background: "#020617",
  border: "1px solid #1f2937",
  padding: "1rem 1.1rem",
};

const labelStyle = {
  fontSize: "0.8rem",
  marginBottom: "0.25rem",
};

const inputStyle = {
  padding: "0.5rem",
  borderRadius: "0.375rem",
  border: "1px solid #374151",
  background: "#020617",
  color: "#e5e7eb",
  fontSize: "0.8rem",
};

const selectStyle = {
  ...inputStyle,
};

const badge = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.15rem 0.45rem",
  borderRadius: "999px",
  fontSize: "0.7rem",
  fontWeight: 500,
};

// helpers de regra de acesso
function accessRuleLabel(rule) {
  switch (rule) {
    case "signup":
      return "Exige cadastro";
    case "member":
      return "Só membros";
    case "free":
    default:
      return "Livre";
  }
}

function accessRuleColor(rule) {
  switch (rule) {
    case "signup":
      return { background: "rgba(59,130,246,0.18)", color: "#bfdbfe" };
    case "member":
      return { background: "rgba(249,115,22,0.18)", color: "#fed7aa" };
    case "free":
    default:
      return { background: "rgba(34,197,94,0.18)", color: "#bbf7d0" };
  }
}

export function AdminArticlesTab() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [errorList, setErrorList] = useState(null);

  // filtros
  const [filterQ, setFilterQ] = useState("");
  const [filterSegment, setFilterSegment] = useState("");
  const [filterPublished, setFilterPublished] = useState("all"); // all | published | draft

  // ---------------------------------------------------------------------------
  // Carregar artigos
  // ---------------------------------------------------------------------------
  async function loadArticles() {
    try {
      setLoadingList(true);
      setErrorList(null);

      const params = {
        limit: 100,
        offset: 0,
      };

      if (filterQ.trim() !== "") params.q = filterQ.trim();
      if (filterSegment.trim() !== "") params.segment = filterSegment.trim();

      if (filterPublished === "published") {
        params.is_published = "1";
      } else if (filterPublished === "draft") {
        params.is_published = "0";
      }

      const { data } = await api.get("/articles/admin", { params });
      setArticles(data?.data || []);
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao listar artigos:", err);
      const apiError = err?.response?.data?.error;
      setErrorList(apiError || "Erro ao carregar artigos.");
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    loadArticles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleApplyFilters(e) {
    e.preventDefault();
    await loadArticles();
  }

  // ---------------------------------------------------------------------------
  // Ações
  // ---------------------------------------------------------------------------
  function handleCreateArticle() {
    // 👉 vai para a tela dedicada de criação
    navigate("/admin/articles/new");
  }

  function handleEditArticle(articleId) {
    // 👉 vai para a tela dedicada de edição
    navigate(`/admin/articles/${articleId}/edit`);
  }

  async function handleDeleteArticle(articleId) {
    if (!window.confirm("Tem certeza que deseja excluir este artigo?")) {
      return;
    }

    try {
      await api.delete(`/articles/${articleId}`);
      await loadArticles();
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao excluir artigo:", err);
      const apiError = err?.response?.data?.error;
      alert(apiError || "Erro ao excluir artigo.");
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div
      style={{
        marginTop: "0.75rem",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
      }}
    >
      {/* Cabeçalho + botão de criar */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Artigos</h2>
          <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
            Lista de artigos cadastrados: título, segmento, regra de acesso, status,
            views e PDFs vinculados. Use o botão ao lado para criar um novo artigo.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateArticle}
          style={{
            padding: "0.55rem 1.1rem",
            borderRadius: "999px",
            border: "none",
            background: "#22c55e",
            color: "#022c22",
            fontWeight: 600,
            fontSize: "0.8rem",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          + Criar artigo
        </button>
      </div>

      {/* Card principal com filtros + tabela */}
      <div style={cardStyle}>
        {/* Filtros */}
        <form
          onSubmit={handleApplyFilters}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "0.75rem",
            marginBottom: "0.9rem",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <label style={labelStyle}>Buscar</label>
            <input
              type="text"
              value={filterQ}
              onChange={(e) => setFilterQ(e.target.value)}
              placeholder="título, slug, segmento..."
              style={inputStyle}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <label style={labelStyle}>Segmento</label>
            <input
              type="text"
              value={filterSegment}
              onChange={(e) => setFilterSegment(e.target.value)}
              placeholder="ex: bancos, corretoras..."
              style={inputStyle}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <label style={labelStyle}>Status</label>
            <select
              value={filterPublished}
              onChange={(e) => setFilterPublished(e.target.value)}
              style={selectStyle}
            >
              <option value="all">Todos</option>
              <option value="published">Publicados</option>
              <option value="draft">Rascunhos</option>
            </select>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
            }}
          >
            <button
              type="submit"
              disabled={loadingList}
              style={{
                padding: "0.55rem 1rem",
                borderRadius: "0.5rem",
                border: "none",
                background: loadingList ? "#4b5563" : "#3b82f6",
                color: "#f9fafb",
                fontWeight: 600,
                fontSize: "0.8rem",
                cursor: loadingList ? "default" : "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {loadingList ? "Carregando..." : "Aplicar filtros"}
            </button>
          </div>
        </form>

        {errorList && (
          <div
            style={{
              marginBottom: "0.75rem",
              padding: "0.65rem 0.75rem",
              borderRadius: "0.65rem",
              background: "#7f1d1d",
              color: "#fecaca",
              fontSize: "0.8rem",
            }}
          >
            {errorList}
          </div>
        )}

        {/* Tabela de artigos */}
        <div
          style={{
            maxHeight: "460px",
            overflow: "auto",
            borderRadius: "0.5rem",
            border: "1px solid #111827",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "0.78rem",
            }}
          >
            <thead>
              <tr
                style={{
                  background: "#020617",
                  position: "sticky",
                  top: 0,
                  zIndex: 1,
                }}
              >
                <th
                  style={{
                    padding: "0.5rem 0.6rem",
                    textAlign: "left",
                    borderBottom: "1px solid #111827",
                    color: "#9ca3af",
                    whiteSpace: "nowrap",
                  }}
                >
                  Título
                </th>
                <th
                  style={{
                    padding: "0.5rem 0.6rem",
                    textAlign: "left",
                    borderBottom: "1px solid #111827",
                    color: "#9ca3af",
                    whiteSpace: "nowrap",
                  }}
                >
                  Segmento
                </th>
                <th
                  style={{
                    padding: "0.5rem 0.6rem",
                    textAlign: "left",
                    borderBottom: "1px solid #111827",
                    color: "#9ca3af",
                    whiteSpace: "nowrap",
                  }}
                >
                  Regra acesso
                </th>
                <th
                  style={{
                    padding: "0.5rem 0.6rem",
                    textAlign: "left",
                    borderBottom: "1px solid #111827",
                    color: "#9ca3af",
                    whiteSpace: "nowrap",
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    padding: "0.5rem 0.6rem",
                    textAlign: "left",
                    borderBottom: "1px solid #111827",
                    color: "#9ca3af",
                    whiteSpace: "nowrap",
                  }}
                >
                  Views
                </th>
                <th
                  style={{
                    padding: "0.5rem 0.6rem",
                    textAlign: "left",
                    borderBottom: "1px solid #111827",
                    color: "#9ca3af",
                    whiteSpace: "nowrap",
                  }}
                >
                  PDFs
                </th>
                <th
                  style={{
                    padding: "0.5rem 0.6rem",
                    textAlign: "left",
                    borderBottom: "1px solid #111827",
                    color: "#9ca3af",
                    whiteSpace: "nowrap",
                  }}
                >
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {(!articles || articles.length === 0) && (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      padding: "0.75rem 0.9rem",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    Nenhum artigo encontrado com os filtros atuais.
                  </td>
                </tr>
              )}

              {articles.map((article) => (
                <tr
                  key={article.id}
                  style={{
                    borderTop: "1px solid #111827",
                  }}
                >
                  <td
                    style={{
                      padding: "0.55rem 0.6rem",
                      verticalAlign: "top",
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 500,
                        marginBottom: "0.1rem",
                        color: "#e5e7eb",
                      }}
                    >
                      {article.title}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "#9ca3af" }}>
                      slug: {article.slug}
                    </div>
                  </td>
                  <td
                    style={{
                      padding: "0.55rem 0.6rem",
                      verticalAlign: "top",
                      fontSize: "0.78rem",
                      color: "#e5e7eb",
                    }}
                  >
                    {article.segment || "-"}
                  </td>
                  <td
                    style={{
                      padding: "0.55rem 0.6rem",
                      verticalAlign: "top",
                    }}
                  >
                    <span
                      style={{
                        ...badge,
                        ...accessRuleColor(article.access_rule),
                      }}
                    >
                      {accessRuleLabel(article.access_rule)}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "0.55rem 0.6rem",
                      verticalAlign: "top",
                    }}
                  >
                    <span
                      style={{
                        ...badge,
                        background: article.is_published
                          ? "rgba(34,197,94,0.2)"
                          : "rgba(148,163,184,0.2)",
                        color: article.is_published ? "#bbf7d0" : "#e5e7eb",
                      }}
                    >
                      {article.is_published ? "Publicado" : "Rascunho"}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "0.55rem 0.6rem",
                      verticalAlign: "top",
                      fontSize: "0.78rem",
                      color: "#e5e7eb",
                    }}
                  >
                    {article.views_count ?? 0}
                  </td>
                  <td
                    style={{
                      padding: "0.55rem 0.6rem",
                      verticalAlign: "top",
                      fontSize: "0.78rem",
                      color: "#e5e7eb",
                    }}
                  >
                    {article.pdfs_count ?? 0}
                  </td>
                  <td
                    style={{
                      padding: "0.55rem 0.6rem",
                      verticalAlign: "top",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "0.35rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleEditArticle(article.id)}
                        style={{
                          padding: "0.3rem 0.6rem",
                          borderRadius: "999px",
                          border: "1px solid #3b82f6",
                          background: "transparent",
                          color: "#bfdbfe",
                          fontSize: "0.75rem",
                          cursor: "pointer",
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteArticle(article.id)}
                        style={{
                          padding: "0.3rem 0.6rem",
                          borderRadius: "999px",
                          border: "1px solid #ef4444",
                          background: "transparent",
                          color: "#fecaca",
                          fontSize: "0.75rem",
                          cursor: "pointer",
                        }}
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
