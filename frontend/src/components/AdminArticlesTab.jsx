// frontend/src/components/AdminArticlesTab.jsx
import React, { useEffect, useState } from "react";
import { api } from "../services/api";

const containerStyle = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1.4fr)",
  gap: "1rem",
  alignItems: "flex-start",
};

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

const textareaStyle = {
  ...inputStyle,
  minHeight: "220px",
  resize: "vertical",
};

const selectStyle = {
  ...inputStyle,
};

const smallHelp = {
  fontSize: "0.75rem",
  color: "#9ca3af",
  marginTop: "0.15rem",
};

const badge = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.15rem 0.45rem",
  borderRadius: "999px",
  fontSize: "0.7rem",
  fontWeight: 500,
};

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
  const [articles, setArticles] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [errorList, setErrorList] = useState(null);

  const [pdfs, setPdfs] = useState([]);
  const [loadingPdfs, setLoadingPdfs] = useState(false);

  // filtros da listagem
  const [filterQ, setFilterQ] = useState("");
  const [filterSegment, setFilterSegment] = useState("");
  const [filterPublished, setFilterPublished] = useState("all"); // all | published | draft

  // view atual: 'list' | 'edit'
  const [activeView, setActiveView] = useState("list");

  // form (create/edit)
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [segment, setSegment] = useState("");
  const [content, setContent] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [accessRule, setAccessRule] = useState("free");
  const [selectedPdfIds, setSelectedPdfIds] = useState([]);

  const [saving, setSaving] = useState(false);
  const [errorForm, setErrorForm] = useState(null);
  const [successForm, setSuccessForm] = useState(null);

  // Carregar artigos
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

  // Carregar PDFs para seleção
  async function loadPdfs() {
    try {
      setLoadingPdfs(true);
      const { data } = await api.get("/pdfs/admin", {
        params: { limit: 500, offset: 0 },
      });
      setPdfs(data?.data || []);
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao listar PDFs:", err);
      // silencioso, não quebra o painel
    } finally {
      setLoadingPdfs(false);
    }
  }

  useEffect(() => {
    loadArticles();
    loadPdfs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleApplyFilters(e) {
    e.preventDefault();
    await loadArticles();
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSegment("");
    setContent("");
    setIsPublished(false);
    setAccessRule("free");
    setSelectedPdfIds([]);
    setErrorForm(null);
    setSuccessForm(null);
  }

  async function handleEditArticle(articleId) {
    try {
      setErrorForm(null);
      setSuccessForm(null);
      setSaving(false);

      const { data } = await api.get(`/articles/${articleId}/admin`);
      setEditingId(articleId);
      setTitle(data.title || "");
      setSegment(data.segment || "");
      setContent(data.content || "");
      setIsPublished(!!data.is_published);
      setAccessRule(data.access_rule || "free");

      const pdfIdsFromArticle =
        Array.isArray(data.pdfs) && data.pdfs.length > 0
          ? data.pdfs.map((p) => p.id)
          : [];
      setSelectedPdfIds(pdfIdsFromArticle);

      // muda para a aba de edição
      setActiveView("edit");
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao carregar artigo:", err);
      const apiError = err?.response?.data?.error;
      setErrorForm(apiError || "Erro ao carregar dados do artigo.");
      setActiveView("edit");
    }
  }

  function handleTogglePdfSelection(pdfId) {
    setSelectedPdfIds((prev) => {
      if (prev.includes(pdfId)) {
        return prev.filter((id) => id !== pdfId);
      }
      return [...prev, pdfId];
    });
  }

  async function handleDeleteArticle(articleId) {
    if (!window.confirm("Tem certeza que deseja excluir este artigo?")) {
      return;
    }

    try {
      await api.delete(`/articles/${articleId}`);
      if (editingId === articleId) resetForm();
      await loadArticles();
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao excluir artigo:", err);
      const apiError = err?.response?.data?.error;
      alert(apiError || "Erro ao excluir artigo.");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrorForm(null);
    setSuccessForm(null);

    try {
      if (!title.trim()) {
        setErrorForm("Título é obrigatório.");
        setSaving(false);
        return;
      }

      const payload = {
        title: title.trim(),
        segment: segment.trim() || null,
        content: content || null,
        is_published: !!isPublished,
        access_rule: accessRule,
        pdf_ids: selectedPdfIds,
      };

      if (editingId) {
        await api.put(`/articles/${editingId}`, payload);
        setSuccessForm("Artigo atualizado com sucesso.");
      } else {
        await api.post("/articles", payload);
        setSuccessForm("Artigo criado com sucesso.");
        resetForm();
      }

      await loadArticles();
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao salvar artigo:", err);
      const apiError = err?.response?.data?.error;
      setErrorForm(apiError || "Erro ao salvar artigo.");
    } finally {
      setSaving(false);
    }
  }

  // HTML da pré-visualização do conteúdo
  function getPreviewHtml() {
    if (!content || content.trim() === "") {
      return `<p style="color:#6b7280;font-size:0.9rem;">Conteúdo ainda vazio. Comece a escrever o artigo para ver a pré-visualização aqui.</p>`;
    }
    // Se for texto puro, converte \n em <br>
    if (!content.includes("<") && !content.includes(">")) {
      const escaped = content
        .split("\n")
        .map((line) => line || "&nbsp;")
        .join("<br/>");
      return `<p style="font-size:0.95rem;line-height:1.6;color:#e5e7eb;">${escaped}</p>`;
    }
    // Caso já venha em HTML
    return content;
  }

  return (
    <div
      style={{
        marginTop: "0.75rem",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
      }}
    >
      {/* Cabeçalho da seção */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Artigos</h2>
        <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
          Gere os artigos que vão aparecer no DailyTechFin: controle de acesso,
          anexos de PDF e visualização prévia.
        </p>
      </div>

      {/* Tabs internas: Lista x Editor */}
      <div
        style={{
          display: "inline-flex",
          padding: "0.25rem",
          borderRadius: "999px",
          background: "#020617",
          border: "1px solid #1f2937",
          marginBottom: "0.25rem",
          gap: "0.25rem",
        }}
      >
        <button
          type="button"
          onClick={() => setActiveView("list")}
          style={{
            padding: "0.35rem 0.9rem",
            borderRadius: "999px",
            border: "none",
            fontSize: "0.85rem",
            cursor: "pointer",
            background: activeView === "list" ? "#0f172a" : "transparent",
            color: activeView === "list" ? "#e5e7eb" : "#6b7280",
          }}
        >
          Lista de artigos
        </button>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setActiveView("edit");
          }}
          style={{
            padding: "0.35rem 0.9rem",
            borderRadius: "999px",
            border: "none",
            fontSize: "0.85rem",
            cursor: "pointer",
            background: activeView === "edit" ? "#0f172a" : "transparent",
            color: activeView === "edit" ? "#e5e7eb" : "#6b7280",
          }}
        >
          Criar / editar + prévia
        </button>
      </div>

      {/* VIEW: LISTA DE ARTIGOS */}
      {activeView === "list" && (
        <div style={{ ...cardStyle, minHeight: "260px" }}>
          {/* Header da lista */}
          <div
            style={{
              marginBottom: "0.75rem",
              display: "flex",
              justifyContent: "space-between",
              gap: "0.5rem",
              alignItems: "center",
            }}
          >
            <div>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600 }}>
                Lista de artigos
              </h3>
              <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
                Use os filtros para encontrar rapidamente e clique em{" "}
                <strong>Editar</strong> para abrir no editor com pré-visualização.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setActiveView("edit");
              }}
              style={{
                padding: "0.45rem 0.9rem",
                borderRadius: "999px",
                border: "1px solid #3b82f6",
                background:
                  "radial-gradient(circle at top left, rgba(59,130,246,0.4), #1e293b)",
                color: "#e5f2ff",
                fontSize: "0.8rem",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              + Novo artigo
            </button>
          </div>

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
              maxHeight: "420px",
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
      )}

      {/* VIEW: EDITOR + PRÉVIA */}
      {activeView === "edit" && (
        <div style={containerStyle}>
          {/* FORMULÁRIO */}
          <div style={cardStyle}>
            <div
              style={{
                marginBottom: "0.75rem",
                display: "flex",
                justifyContent: "space-between",
                gap: "0.5rem",
                alignItems: "center",
              }}
            >
              <div>
                <h3 style={{ fontSize: "0.95rem", fontWeight: 600 }}>
                  {editingId ? "Editar artigo" : "Novo artigo"}
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
                  Escreva o conteúdo, defina a regra de acesso e vincule PDFs.
                  A prévia ao lado mostra como isso tende a aparecer no site.
                </p>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: "0.5rem",
                  flexWrap: "wrap",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveView("list")}
                  style={{
                    padding: "0.35rem 0.7rem",
                    borderRadius: "999px",
                    border: "1px solid #4b5563",
                    background: "transparent",
                    color: "#e5e7eb",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Voltar para lista
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    style={{
                      padding: "0.35rem 0.7rem",
                      borderRadius: "999px",
                      border: "1px solid #64748b",
                      background: "transparent",
                      color: "#e5e7eb",
                      fontSize: "0.75rem",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Novo artigo
                  </button>
                )}
              </div>
            </div>

            {errorForm && (
              <div
                style={{
                  marginBottom: "0.6rem",
                  padding: "0.6rem 0.7rem",
                  borderRadius: "0.6rem",
                  background: "#7f1d1d",
                  color: "#fecaca",
                  fontSize: "0.8rem",
                }}
              >
                {errorForm}
              </div>
            )}

            {successForm && (
              <div
                style={{
                  marginBottom: "0.6rem",
                  padding: "0.6rem 0.7rem",
                  borderRadius: "0.6rem",
                  background: "#052e16",
                  color: "#bbf7d0",
                  fontSize: "0.8rem",
                }}
              >
                {successForm}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.7rem",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={labelStyle}>Título *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={labelStyle}>Segmento</label>
                <input
                  type="text"
                  value={segment}
                  onChange={(e) => setSegment(e.target.value)}
                  placeholder="ex: bancos, corretoras..."
                  style={inputStyle}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={labelStyle}>Regra de acesso</label>
                <select
                  value={accessRule}
                  onChange={(e) => setAccessRule(e.target.value)}
                  style={selectStyle}
                >
                  <option value="free">Livre</option>
                  <option value="signup">Exige cadastro</option>
                  <option value="member">Só membros</option>
                </select>
                <div style={smallHelp}>
                  Isso controla quem pode ver/baixar (aberto, login grátis ou só
                  membros).
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={labelStyle}>
                  Conteúdo (aceita texto, HTML ou markdown simples)
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  style={textareaStyle}
                  placeholder="Você pode colar o conteúdo bruto do artigo aqui. Se usar HTML, a prévia vai respeitar a formatação (h2, p, strong, etc.)."
                />
                <div style={smallHelp}>
                  Dica: use títulos (&lt;h2&gt;), listas (&lt;ul&gt;/&lt;li&gt;)
                  e negrito (&lt;strong&gt;) para ficar bem próximo do visual
                  final.
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <label style={labelStyle}>Status</label>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <input
                      id="is_published_chk"
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      style={{ cursor: "pointer" }}
                    />
                    <label
                      htmlFor="is_published_chk"
                      style={{ fontSize: "0.8rem", cursor: "pointer" }}
                    >
                      Artigo publicado
                    </label>
                  </div>
                  <div style={smallHelp}>
                    Desmarcado = rascunho (não aparece no site público).
                  </div>
                </div>
              </div>

              {/* Seleção de PDFs */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                <label style={labelStyle}>PDFs vinculados a este artigo</label>
                <div
                  style={{
                    maxHeight: "150px",
                    overflow: "auto",
                    borderRadius: "0.45rem",
                    border: "1px solid #111827",
                    padding: "0.4rem 0.5rem",
                    background: "#020617",
                  }}
                >
                  {loadingPdfs && (
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "#9ca3af",
                        padding: "0.25rem 0.1rem",
                      }}
                    >
                      Carregando PDFs...
                    </div>
                  )}

                  {!loadingPdfs && (!pdfs || pdfs.length === 0) && (
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "#6b7280",
                        padding: "0.25rem 0.1rem",
                      }}
                    >
                      Nenhum PDF cadastrado ainda.
                    </div>
                  )}

                  {!loadingPdfs &&
                    pdfs &&
                    pdfs.map((pdf) => (
                      <label
                        key={pdf.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          padding: "0.2rem 0.15rem",
                          fontSize: "0.78rem",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selectedPdfIds.includes(pdf.id)}
                          onChange={() => handleTogglePdfSelection(pdf.id)}
                          style={{ cursor: "pointer" }}
                        />
                        <span style={{ color: "#e5e7eb" }}>
                          {pdf.original_name ||
                            pdf.filename ||
                            `PDF #${pdf.id}`}
                        </span>
                      </label>
                    ))}
                </div>
                <div style={smallHelp}>
                  Esses PDFs aparecem como anexos deste artigo na área de
                  membros / downloads.
                </div>
              </div>

              <div
                style={{
                  marginTop: "0.6rem",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "0.5rem",
                }}
              >
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  style={{
                    padding: "0.55rem 1rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #4b5563",
                    background: "transparent",
                    color: "#e5e7eb",
                    fontSize: "0.8rem",
                    cursor: saving ? "default" : "pointer",
                  }}
                >
                  Limpar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "0.55rem 1.1rem",
                    borderRadius: "0.5rem",
                    border: "none",
                    background: saving ? "#4b5563" : "#22c55e",
                    color: "#022c22",
                    fontWeight: 600,
                    fontSize: "0.8rem",
                    cursor: saving ? "default" : "pointer",
                  }}
                >
                  {saving
                    ? "Salvando..."
                    : editingId
                    ? "Salvar alterações"
                    : "Criar artigo"}
                </button>
              </div>
            </form>
          </div>

          {/* PRÉ-VISUALIZAÇÃO */}
          <div style={cardStyle}>
            <div
              style={{
                marginBottom: "0.75rem",
                display: "flex",
                justifyContent: "space-between",
                gap: "0.5rem",
                alignItems: "center",
              }}
            >
              <div>
                <h3 style={{ fontSize: "0.95rem", fontWeight: 600 }}>
                  Pré-visualização
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
                  Simulação do artigo no site: título, meta-informações e corpo
                  de texto.
                </p>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: "0.25rem",
                }}
              >
                <span
                  style={{
                    ...badge,
                    background: isPublished
                      ? "rgba(34,197,94,0.2)"
                      : "rgba(148,163,184,0.2)",
                    color: isPublished ? "#bbf7d0" : "#e5e7eb",
                  }}
                >
                  {isPublished ? "Publicado" : "Rascunho"}
                </span>
                <span
                  style={{
                    ...badge,
                    ...accessRuleColor(accessRule),
                    fontSize: "0.7rem",
                  }}
                >
                  {accessRuleLabel(accessRule)}
                </span>
              </div>
            </div>

            <div
              style={{
                borderRadius: "0.75rem",
                border: "1px solid #111827",
                padding: "0.9rem 1rem",
                background:
                  "radial-gradient(circle at top left, #020617, #020617 40%, #020617)",
                maxHeight: "460px",
                overflow: "auto",
              }}
            >
              {/* Título */}
              <h1
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  marginBottom: "0.35rem",
                  color: "#f9fafb",
                }}
              >
                {title.trim() || "Título do artigo"}
              </h1>

              {/* Segmento + meta */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.4rem",
                  alignItems: "center",
                  marginBottom: "0.7rem",
                }}
              >
                {segment && (
                  <span
                    style={{
                      ...badge,
                      background: "rgba(59,130,246,0.18)",
                      color: "#bfdbfe",
                    }}
                  >
                    {segment}
                  </span>
                )}
                <span style={{ fontSize: "0.75rem", color: "#6b7280" }}>
                  DailyTechFin · prévia de artigo
                </span>
              </div>

              {/* Conteúdo */}
              <div
                style={{
                  fontSize: "0.92rem",
                  lineHeight: 1.7,
                  color: "#e5e7eb",
                }}
                dangerouslySetInnerHTML={{ __html: getPreviewHtml() }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
