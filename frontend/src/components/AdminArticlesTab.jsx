// frontend/src/components/AdminArticlesTab.jsx
import React, { useEffect, useState, useRef } from "react";
import { api } from "../services/api";

const containerStyleTwoCols = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1.2fr)",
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

// estilos do editor rico
const toolbarStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "0.35rem",
  padding: "0.4rem 0.45rem",
  borderRadius: "0.5rem",
  border: "1px solid #1f2937",
  background: "#020617",
  marginBottom: "0.5rem",
};

const toolbarButtonStyle = (active = false) => ({
  borderRadius: "999px",
  border: "1px solid " + (active ? "#3b82f6" : "#374151"),
  background: active ? "rgba(59,130,246,0.15)" : "transparent",
  color: active ? "#bfdbfe" : "#e5e7eb",
  fontSize: "0.75rem",
  padding: "0.25rem 0.6rem",
  cursor: "pointer",
});

const editorAreaStyle = {
  minHeight: "260px",
  maxHeight: "320px",
  overflowY: "auto",
  borderRadius: "0.5rem",
  border: "1px solid #111827",
  padding: "0.6rem 0.7rem",
  background: "#020617",
  fontSize: "0.86rem",
  lineHeight: 1.5,
  color: "#e5e7eb",
};

// -----------------------------------------------------------------------------
// Helpers de regra de acesso
// -----------------------------------------------------------------------------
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

// -----------------------------------------------------------------------------
// Mini editor "Word-like" com contentEditable (sem libs externas)
// -----------------------------------------------------------------------------
function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null);

  // sincroniza HTML vindo de fora com o editor
  useEffect(() => {
    if (editorRef.current) {
      const currentHtml = editorRef.current.innerHTML;
      const nextHtml = value || "";
      if (currentHtml !== nextHtml) {
        editorRef.current.innerHTML = nextHtml;
      }
    }
  }, [value]);

  const exec = (command, arg = null) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    try {
      document.execCommand(command, false, arg);
      if (onChange) {
        onChange(editorRef.current.innerHTML);
      }
    } catch (e) {
      console.warn("[RichTextEditor] execCommand error:", e);
    }
  };

  const handleInput = (e) => {
    if (onChange) onChange(e.currentTarget.innerHTML);
  };

  const handleCreateLink = () => {
    const url = window.prompt("Digite a URL do link:");
    if (!url) return;
    exec("createLink", url);
  };

  const handleRemoveFormat = () => {
    exec("removeFormat");
    exec("unlink");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
      {/* Toolbar */}
      <div style={toolbarStyle}>
        <button
          type="button"
          onClick={() => exec("bold")}
          style={toolbarButtonStyle()}
        >
          B
        </button>
        <button
          type="button"
          onClick={() => exec("italic")}
          style={toolbarButtonStyle()}
        >
          I
        </button>
        <button
          type="button"
          onClick={() => exec("underline")}
          style={toolbarButtonStyle()}
        >
          U
        </button>

        <span style={{ width: "1px", height: "20px", background: "#1f2937" }} />

        <button
          type="button"
          onClick={() => exec("formatBlock", "<h2>")}
          style={toolbarButtonStyle()}
        >
          Título 2
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "<h3>")}
          style={toolbarButtonStyle()}
        >
          Título 3
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "<p>")}
          style={toolbarButtonStyle()}
        >
          Normal
        </button>

        <span style={{ width: "1px", height: "20px", background: "#1f2937" }} />

        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          style={toolbarButtonStyle()}
        >
          • Lista
        </button>
        <button
          type="button"
          onClick={() => exec("insertOrderedList")}
          style={toolbarButtonStyle()}
        >
          1. Lista
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "<blockquote>")}
          style={toolbarButtonStyle()}
        >
          “ Citação
        </button>

        <span style={{ width: "1px", height: "20px", background: "#1f2937" }} />

        <button
          type="button"
          onClick={handleCreateLink}
          style={toolbarButtonStyle()}
        >
          Link
        </button>
        <button
          type="button"
          onClick={handleRemoveFormat}
          style={toolbarButtonStyle()}
        >
          Limpar formato
        </button>
      </div>

      {/* Área editável */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        style={editorAreaStyle}
        suppressContentEditableWarning={true}
      />
    </div>
  );
}

// -----------------------------------------------------------------------------
// Componente principal
// -----------------------------------------------------------------------------
export function AdminArticlesTab() {
  // sub-aba interna: lista vs form+preview
  const [activeSubTab, setActiveSubTab] = useState("list"); // "list" | "form"

  const [articles, setArticles] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [errorList, setErrorList] = useState(null);

  const [pdfs, setPdfs] = useState([]);
  const [loadingPdfs, setLoadingPdfs] = useState(false);

  // filtros da listagem
  const [filterQ, setFilterQ] = useState("");
  const [filterSegment, setFilterSegment] = useState("");
  const [filterPublished, setFilterPublished] = useState("all"); // all | published | draft

  // form (create/edit)
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [segment, setSegment] = useState("");
  const [content, setContent] = useState(""); // HTML do editor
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
      // não é fatal pro painel, então só logamos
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

      // muda para tela de formulário + preview
      setActiveSubTab("form");

      // carrega dados completos + PDFs vinculados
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
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao carregar artigo:", err);
      const apiError = err?.response?.data?.error;
      setErrorForm(apiError || "Erro ao carregar dados do artigo.");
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
        content: content || null, // HTML vindo do editor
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

  // ---------------------------------------------------------------------------
  // Views
  // ---------------------------------------------------------------------------
  function renderListView() {
    return (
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
    );
  }

  function renderFormAndPreview() {
    return (
      <div style={containerStyleTwoCols}>
        {/* Metadados + PDFs */}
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
                Defina título, segmento, regra de acesso, status e PDFs
                vinculados.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActiveSubTab("form");
                }}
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
                Isso controla a experiência de quem vai baixar os PDFs / ler o
                conteúdo (livre, exige login, só membros).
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
                  maxHeight: "180px",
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
                    Nenhum PDF cadastrado ainda. Use a aba de PDFs para enviar
                    novos arquivos.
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
                        {pdf.original_name || pdf.filename || `PDF #${pdf.id}`}
                      </span>
                    </label>
                  ))}
              </div>
              <div style={smallHelp}>
                Esses PDFs vão aparecer como anexos/links desse artigo na área
                de membros / downloads.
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

        {/* Editor + Preview */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          {/* Editor tipo Word (nosso) */}
          <div style={cardStyle}>
            <h3
              style={{
                fontSize: "0.9rem",
                fontWeight: 600,
                marginBottom: "0.5rem",
              }}
            >
              Conteúdo do artigo (editor avançado)
            </h3>
            <p
              style={{
                fontSize: "0.8rem",
                color: "#9ca3af",
                marginBottom: "0.5rem",
              }}
            >
              Use o editor abaixo como se fosse um Word: negrito, itálico,
              sublinhado, títulos, listas, citações, links etc. O HTML gerado é
              o que vai para o site.
            </p>

            <RichTextEditor value={content} onChange={setContent} />
          </div>

          {/* Pré-visualização */}
          <div style={cardStyle}>
            <h3
              style={{
                fontSize: "0.9rem",
                fontWeight: 600,
                marginBottom: "0.4rem",
              }}
            >
              Pré-visualização (como no site)
            </h3>
            <p
              style={{
                fontSize: "0.8rem",
                color: "#9ca3af",
                marginBottom: "0.6rem",
              }}
            >
              Esta prévia simula a área de conteúdo do artigo no Dailytechfin.
            </p>

            <div
              style={{
                borderRadius: "0.5rem",
                border: "1px solid #111827",
                padding: "0.9rem 1rem",
                background:
                  "radial-gradient(circle at top left, #020617, #020617 40%, #020617 100%)",
                maxHeight: "260px",
                overflow: "auto",
              }}
            >
              <h1
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  marginBottom: "0.5rem",
                  color: "#e5e7eb",
                }}
              >
                {title.trim() || "Pré-visualização do artigo"}
              </h1>
              <div
                style={{
                  fontSize: "0.9rem",
                  color: "#e5e7eb",
                }}
                dangerouslySetInnerHTML={{
                  __html:
                    content && content.trim()
                      ? content
                      : "<p style='color:#9ca3af;'>Comece a escrever o conteúdo do artigo no editor ao lado para ver a prévia aqui.</p>",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render principal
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
      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Artigos</h2>
        <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
          CRUD completo de artigos: listar, criar, editar, excluir, vincular PDFs
          e editar o conteúdo em um editor avançado estilo Word, com
          pré-visualização.
        </p>
      </div>

      {/* Sub-abas internas (Listar x Criar/Editar) */}
      <div
        style={{
          display: "inline-flex",
          padding: "0.25rem",
          borderRadius: "999px",
          background: "#020617",
          border: "1px solid #1f2937",
          marginBottom: "0.25rem",
        }}
      >
        <button
          type="button"
          onClick={() => setActiveSubTab("list")}
          style={{
            padding: "0.35rem 0.9rem",
            borderRadius: "999px",
            border: "none",
            fontSize: "0.85rem",
            cursor: "pointer",
            background: activeSubTab === "list" ? "#0f172a" : "transparent",
            color: activeSubTab === "list" ? "#e5e7eb" : "#6b7280",
          }}
        >
          Listar artigos
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveSubTab("form");
            if (!editingId) {
              // entrando em "novo artigo"
              resetForm();
            }
          }}
          style={{
            padding: "0.35rem 0.9rem",
            borderRadius: "999px",
            border: "none",
            fontSize: "0.85rem",
            cursor: "pointer",
            background: activeSubTab === "form" ? "#0f172a" : "transparent",
            color: activeSubTab === "form" ? "#e5e7eb" : "#6b7280",
          }}
        >
          Criar / editar & pré-visualizar
        </button>
      </div>

      {activeSubTab === "list" ? renderListView() : renderFormAndPreview()}
    </div>
  );
}
