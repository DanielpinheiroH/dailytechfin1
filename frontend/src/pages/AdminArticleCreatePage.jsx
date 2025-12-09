import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";

// AJUSTE ESTE ENDPOINT CONFORME SUA API DE PDF
const PDF_UPLOAD_ENDPOINT = "/pdfs/upload"; // ex: "/pdfs/upload" ou "/admin/pdfs/upload";

// ------------------ estilos base ------------------
const pageWrapper = {
  minHeight: "100vh",
  background:
    "radial-gradient(circle at top left, #020617, #020617 45%, #020617 100%)",
  color: "#e5e7eb",
  padding: "1.5rem 1.25rem 2.5rem",
};

const pageInner = {
  maxWidth: "1200px",
  margin: "0 auto",
};

const containerStyleTwoCols = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.05fr) minmax(0, 1.95fr)", // meta à esquerda, editor/preview à direita
  gap: "1.4rem",
  alignItems: "flex-start",
};

const cardStyle = {
  borderRadius: "0.9rem",
  background:
    "linear-gradient(145deg, rgba(15,23,42,0.96), rgba(15,23,42,0.99))",
  border: "1px solid rgba(55,65,81,0.9)",
  padding: "1rem 1.15rem 1.1rem",
  boxShadow: "0 18px 45px rgba(15,23,42,0.85)",
};

const cardHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "0.75rem",
  marginBottom: "0.55rem",
};

const cardTitle = {
  fontSize: "0.98rem",
  fontWeight: 600,
};

const cardSubtitle = {
  fontSize: "0.8rem",
  color: "#9ca3af",
};

const labelStyle = {
  fontSize: "0.8rem",
  marginBottom: "0.25rem",
};

const inputStyle = {
  padding: "0.55rem 0.6rem",
  borderRadius: "0.45rem",
  border: "1px solid #374151",
  background: "#020617",
  color: "#e5e7eb",
  fontSize: "0.85rem",
};

const selectStyle = {
  ...inputStyle,
};

const smallHelp = {
  fontSize: "0.75rem",
  color: "#9ca3af",
  marginTop: "0.15rem",
};

const toolbarStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "0.35rem",
  padding: "0.45rem 0.5rem",
  borderRadius: "0.6rem",
  border: "1px solid #1f2937",
  background: "linear-gradient(135deg, #020617, #020617)",
  marginBottom: "0.6rem",
};

const toolbarButtonStyle = (active = false) => ({
  borderRadius: "999px",
  border: "1px solid " + (active ? "#3b82f6" : "#374151"),
  background: active ? "rgba(59,130,246,0.16)" : "rgba(15,23,42,0.9)",
  color: active ? "#bfdbfe" : "#e5e7eb",
  fontSize: "0.75rem",
  padding: "0.3rem 0.8rem",
  cursor: "pointer",
});

// EDITOR GRANDÃO
const editorAreaStyle = {
  minHeight: "480px",
  maxHeight: "640px",
  overflowY: "auto",
  borderRadius: "0.75rem",
  border: "1px solid #111827",
  padding: "0.8rem 0.9rem",
  background: "#020617",
  fontSize: "0.95rem",
  lineHeight: 1.7,
  color: "#e5e7eb",
};

// ------------------ helpers ------------------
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

// ------------------ Editor Rich Text ------------------
function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null);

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
      <div style={toolbarStyle}>
        {/* básico */}
        <button type="button" onClick={() => exec("bold")} style={toolbarButtonStyle()}>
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

        <span style={{ width: 1, height: 20, background: "#1f2937" }} />

        {/* títulos */}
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

        <span style={{ width: 1, height: 20, background: "#1f2937" }} />

        {/* listas */}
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

        <span style={{ width: 1, height: 20, background: "#1f2937" }} />

        {/* alinhamento */}
        <button
          type="button"
          onClick={() => exec("justifyLeft")}
          style={toolbarButtonStyle()}
        >
          ⬅
        </button>
        <button
          type="button"
          onClick={() => exec("justifyCenter")}
          style={toolbarButtonStyle()}
        >
          ⭥
        </button>
        <button
          type="button"
          onClick={() => exec("justifyRight")}
          style={toolbarButtonStyle()}
        >
          ➡
        </button>

        <span style={{ width: 1, height: 20, background: "#1f2937" }} />

        {/* links */}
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

      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        style={editorAreaStyle}
        suppressContentEditableWarning
      />
    </div>
  );
}

// ------------------ TELA DE CRIAÇÃO / EDIÇÃO ------------------
export function AdminArticleCreatePage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [title, setTitle] = useState("");
  const [segment, setSegment] = useState("");
  const [accessRule, setAccessRule] = useState("free");
  const [isPublished, setIsPublished] = useState(false);
  const [content, setContent] = useState("");

  const [pdfs, setPdfs] = useState([]); // apenas PDFs anexados neste artigo
  const [selectedPdfIds, setSelectedPdfIds] = useState([]);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const [saving, setSaving] = useState(false);
  const [errorForm, setErrorForm] = useState(null);
  const [successForm, setSuccessForm] = useState(null);
  const [loadingArticle, setLoadingArticle] = useState(false);

  // -------- Carregar artigo em modo edição --------
  async function loadArticle(articleId) {
    try {
      setLoadingArticle(true);
      setErrorForm(null);

      const { data } = await api.get(`/articles/${articleId}/admin`);

      setTitle(data.title || "");
      setSegment(data.segment || "");
      setAccessRule(data.access_rule || "free");
      setIsPublished(!!data.is_published);
      setContent(data.content || "");

      const articlePdfs = Array.isArray(data.pdfs) ? data.pdfs : [];
      const pdfIdsFromArticle =
        articlePdfs.length > 0 ? articlePdfs.map((p) => p.id) : [];

      // só PDFs ligados ao artigo
      setPdfs(articlePdfs);
      setSelectedPdfIds(pdfIdsFromArticle);
    } catch (err) {
      console.error("[AdminArticleCreatePage] Erro ao carregar artigo:", err);
      const apiError = err?.response?.data?.error;
      setErrorForm(apiError || "Erro ao carregar dados do artigo.");
    } finally {
      setLoadingArticle(false);
    }
  }

  useEffect(() => {
    if (isEditMode) {
      loadArticle(id);
    } else {
      // modo criação: limpa estado
      setTitle("");
      setSegment("");
      setAccessRule("free");
      setIsPublished(false);
      setContent("");
      setPdfs([]);
      setSelectedPdfIds([]);
      setErrorForm(null);
      setSuccessForm(null);
    }
  }, [id, isEditMode]);

  function handleTogglePdf(pdfId) {
    setSelectedPdfIds((prev) =>
      prev.includes(pdfId) ? prev.filter((pid) => pid !== pdfId) : [...prev, pdfId],
    );
  }

  async function handlePdfUploadChange(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploadError(null);
    setUploadingPdf(true);

    try {
      const uploadedPdfs = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        // se sua API usar access_rule no upload:
        try {
          formData.append("access_rule", accessRule || "member");
        } catch (_) {}

        const resp = await api.post(PDF_UPLOAD_ENDPOINT, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        const created = resp?.data?.data || resp?.data;
        if (created && created.id) {
          uploadedPdfs.push(created);
        }
      }

      if (uploadedPdfs.length > 0) {
        // adiciona apenas os que foram anexados "na hora"
        setPdfs((prev) => [...prev, ...uploadedPdfs]);
        setSelectedPdfIds((prev) => [
          ...prev,
          ...uploadedPdfs.map((p) => p.id),
        ]);
      }
    } catch (err) {
      console.error("[AdminArticleCreatePage] Erro ao enviar PDF:", err);
      const apiError = err?.response?.data?.error;
      setUploadError(apiError || "Erro ao enviar PDF.");
    } finally {
      setUploadingPdf(false);
      e.target.value = "";
    }
  }

  // -------- Submit --------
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
        access_rule: accessRule,
        is_published: !!isPublished,
        content: content || null,
        pdf_ids: selectedPdfIds,
      };

      if (isEditMode) {
        await api.put(`/articles/${id}`, payload);
        setSuccessForm("Artigo atualizado com sucesso.");
      } else {
        await api.post("/articles", payload);
        setSuccessForm("Artigo criado com sucesso.");
      }
    } catch (err) {
      console.error("[AdminArticleCreatePage] Erro ao salvar artigo:", err);
      const apiError = err?.response?.data?.error;
      setErrorForm(apiError || "Erro ao salvar artigo.");
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    if (isEditMode) {
      // em edição, recarrega o artigo original
      if (id) loadArticle(id);
    } else {
      setTitle("");
      setSegment("");
      setAccessRule("free");
      setIsPublished(false);
      setContent("");
      setPdfs([]);
      setSelectedPdfIds([]);
      setErrorForm(null);
      setSuccessForm(null);
    }
  }

  function handleBack() {
    navigate("/admin");
  }

  const pageTitle = isEditMode ? "Editar artigo" : "Criar novo artigo";
  const pageSubtitle = isEditMode
    ? "Edite conteúdo, anexos e regra de acesso sem sair do painel."
    : "Crie um novo conteúdo com PDFs anexados e prévia em tempo real.";

  const modeLabel = isEditMode ? "Edição" : "Criação";

  // ------------------ RENDER ------------------
  return (
    <div style={pageWrapper}>
      <div style={pageInner}>
        {/* Cabeçalho */}
        <div
          style={{
            marginBottom: "1.4rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.75rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button
              type="button"
              onClick={handleBack}
              style={{
                padding: "0.45rem 0.9rem",
                borderRadius: "999px",
                border: "1px solid #1f2937",
                background: "rgba(15,23,42,0.96)",
                color: "#e5e7eb",
                fontSize: "0.8rem",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              <span style={{ fontSize: "0.9rem" }}>←</span>
              <span>Voltar para o painel</span>
            </button>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <h1 style={{ fontSize: "1.3rem", fontWeight: 600 }}>{pageTitle}</h1>
                <span
                  style={{
                    fontSize: "0.7rem",
                    padding: "0.15rem 0.55rem",
                    borderRadius: "999px",
                    border: "1px solid rgba(148,163,184,0.8)",
                    color: "#e5e7eb",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  {modeLabel}
                </span>
              </div>
              <p
                style={{
                  fontSize: "0.85rem",
                  color: "#9ca3af",
                  marginTop: "0.2rem",
                }}
              >
                {pageSubtitle}
              </p>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "0.25rem",
            }}
          >
            <div
              style={{
                padding: "0.25rem 0.7rem",
                borderRadius: "999px",
                border: "1px solid #1f2937",
                fontSize: "0.75rem",
                color: "#9ca3af",
              }}
            >
              Regra de acesso: <strong>{accessRuleLabel(accessRule)}</strong>
            </div>
            {isPublished ? (
              <span
                style={{
                  fontSize: "0.7rem",
                  padding: "0.15rem 0.55rem",
                  borderRadius: "999px",
                  background: "rgba(22,163,74,0.09)",
                  border: "1px solid rgba(74,222,128,0.3)",
                  color: "#bbf7d0",
                }}
              >
                Publicado
              </span>
            ) : (
              <span
                style={{
                  fontSize: "0.7rem",
                  padding: "0.15rem 0.55rem",
                  borderRadius: "999px",
                  background: "rgba(30,64,175,0.16)",
                  border: "1px solid rgba(129,140,248,0.45)",
                  color: "#c7d2fe",
                }}
              >
                Rascunho
              </span>
            )}
          </div>
        </div>

        {loadingArticle && isEditMode && (
          <div
            style={{
              marginBottom: "0.8rem",
              padding: "0.6rem 0.8rem",
              borderRadius: "0.75rem",
              background:
                "linear-gradient(135deg, rgba(15,23,42,0.96), rgba(15,23,42,0.99))",
              border: "1px solid #1f2937",
              color: "#e5e7eb",
              fontSize: "0.8rem",
            }}
          >
            Carregando dados do artigo...
          </div>
        )}

        <div style={containerStyleTwoCols}>
          {/* LADO ESQUERDO: metadados + PDFs */}
          <div style={cardStyle}>
            <div style={cardHeader}>
              <div>
                <div style={cardTitle}>Metadados do artigo</div>
                <div style={cardSubtitle}>
                  Título, segmento, regra de acesso e status de publicação.
                </div>
              </div>
            </div>

            <div
              style={{
                margin: "0.7rem 0 0.8rem",
                borderTop: "1px solid rgba(31,41,55,0.9)",
              }}
            />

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
              style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={labelStyle}>Título *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={inputStyle}
                />
                <div style={{ ...smallHelp, marginTop: "0.05rem" }}>
                  Esse é o título que aparece no site e na listagem de artigos.
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={labelStyle}>Segmento</label>
                <input
                  type="text"
                  value={segment}
                  onChange={(e) => setSegment(e.target.value)}
                  placeholder="ex: bancos, corretoras..."
                  style={inputStyle}
                />
                <div style={{ ...smallHelp, marginTop: "0.05rem" }}>
                  Opcional. Ajuda na organização interna por tipo de instituição.
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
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
                  Controle fino da experiência: aberto, só com cadastro ou exclusivo para
                  membros.
                </div>
              </div>

              <div>
                <label style={labelStyle}>Status</label>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    marginTop: "0.1rem",
                  }}
                >
                  <input
                    id="is_published"
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    style={{ cursor: "pointer" }}
                  />
                  <label
                    htmlFor="is_published"
                    style={{ fontSize: "0.8rem", cursor: "pointer" }}
                  >
                    Artigo publicado
                  </label>
                </div>
                <div style={smallHelp}>
                  Se desmarcado, fica como rascunho e não aparece no site público.
                </div>
              </div>

              {/* PDFs */}
              <div
                style={{
                  marginTop: "0.8rem",
                  paddingTop: "0.75rem",
                  borderTop: "1px dashed rgba(55,65,81,0.9)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.35rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span
                      style={{
                        fontSize: "0.78rem",
                        color: "#9ca3af",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        marginBottom: "0.1rem",
                      }}
                    >
                      PDFs
                    </span>
                    <span style={{ fontSize: "0.8rem" }}>Anexos do artigo</span>
                  </div>

                  <div
                    style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
                  >
                    <input
                      id="pdf-upload-input"
                      type="file"
                      accept="application/pdf"
                      multiple
                      onChange={handlePdfUploadChange}
                      style={{ display: "none" }}
                    />
                    <label
                      htmlFor="pdf-upload-input"
                      style={{
                        padding: "0.35rem 0.85rem",
                        borderRadius: "999px",
                        border: "1px solid #3b82f6",
                        background: "rgba(37,99,235,0.16)",
                        color: "#bfdbfe",
                        fontSize: "0.75rem",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {uploadingPdf ? "Enviando..." : "+ Anexar PDF"}
                    </label>
                  </div>
                </div>

                {uploadError && (
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "#fecaca",
                      background: "#7f1d1d",
                      borderRadius: "0.55rem",
                      padding: "0.35rem 0.45rem",
                      marginTop: "0.1rem",
                    }}
                  >
                    {uploadError}
                  </div>
                )}

                <div
                  style={{
                    marginTop: "0.35rem",
                    maxHeight: "220px",
                    overflow: "auto",
                    borderRadius: "0.6rem",
                    border: "1px solid #111827",
                    padding: "0.4rem 0.5rem",
                    background:
                      "radial-gradient(circle at top, #020617, #020617 60%, #020617)",
                  }}
                >
                  {(!pdfs || pdfs.length === 0) && (
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "#6b7280",
                        padding: "0.25rem 0.1rem",
                      }}
                    >
                      Nenhum PDF anexado ainda. Use o botão "Anexar PDF" acima para
                      incluir materiais complementares.
                    </div>
                  )}

                  {pdfs &&
                    pdfs.length > 0 &&
                    pdfs.map((pdf) => (
                      <label
                        key={pdf.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "0.4rem",
                          padding: "0.28rem 0.2rem",
                          fontSize: "0.78rem",
                          cursor: "pointer",
                          borderBottom: "1px dashed rgba(31,41,55,0.8)",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.4rem",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedPdfIds.includes(pdf.id)}
                            onChange={() => handleTogglePdf(pdf.id)}
                            style={{ cursor: "pointer" }}
                          />
                          <span style={{ color: "#e5e7eb" }}>
                            {pdf.original_name ||
                              pdf.filename ||
                              `PDF #${pdf.id}`}
                          </span>
                        </div>
                      </label>
                    ))}
                </div>

                <div style={smallHelp}>
                  Só os PDFs marcados ficam visíveis como anexos/links no artigo.
                </div>
              </div>

              {/* Botões */}
              <div
                style={{
                  marginTop: "0.9rem",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "0.6rem",
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  style={{
                    padding: "0.6rem 1rem",
                    borderRadius: "0.75rem",
                    border: "1px solid #4b5563",
                    background: "transparent",
                    color: "#e5e7eb",
                    fontSize: "0.8rem",
                    cursor: saving ? "default" : "pointer",
                  }}
                >
                  {isEditMode ? "Recarregar dados" : "Limpar"}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "0.6rem 1.2rem",
                    borderRadius: "0.75rem",
                    border: "none",
                    background: saving ? "#4b5563" : "#22c55e",
                    color: "#022c22",
                    fontWeight: 600,
                    fontSize: "0.82rem",
                    cursor: saving ? "default" : "pointer",
                  }}
                >
                  {saving
                    ? "Salvando..."
                    : isEditMode
                    ? "Salvar alterações"
                    : "Criar artigo"}
                </button>
              </div>
            </form>
          </div>

          {/* LADO DIREITO: editor + preview (lado a lado) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1fr)",
              gap: "0.9rem",
              alignItems: "stretch",
            }}
          >
            {/* Editor */}
            <div style={cardStyle}>
              <div style={cardHeader}>
                <div>
                  <div style={cardTitle}>Conteúdo do artigo</div>
                  <div style={cardSubtitle}>
                    Escreva no editor e veja a prévia ao lado, em tempo real.
                  </div>
                </div>
              </div>

              <div
                style={{
                  margin: "0.6rem 0 0.7rem",
                  borderTop: "1px solid rgba(31,41,55,0.9)",
                }}
              />

              <RichTextEditor value={content} onChange={setContent} />
            </div>

            {/* Preview */}
            <div style={cardStyle}>
              <div style={cardHeader}>
                <div>
                  <div style={cardTitle}>Pré-visualização</div>
                  <div style={cardSubtitle}>
                    Simulação da área de leitura do artigo no Dailytechfin.
                  </div>
                </div>
              </div>

              <div
                style={{
                  margin: "0.6rem 0 0.7rem",
                  borderTop: "1px solid rgba(31,41,55,0.9)",
                }}
              />

              <div
                style={{
                  borderRadius: "0.75rem",
                  border: "1px solid #111827",
                  padding: "1rem 1.1rem",
                  background:
                    "radial-gradient(circle at top, #020617, #020617 60%, #020617)",
                  maxHeight: "640px",
                  minHeight: "480px",
                  overflow: "auto",
                }}
              >
                <h1
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 600,
                    marginBottom: "0.6rem",
                    color: "#e5e7eb",
                  }}
                >
                  {title.trim() || "Pré-visualização do artigo"}
                </h1>

                <div
                  style={{ fontSize: "0.95rem", color: "#e5e7eb" }}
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
      </div>
    </div>
  );
}
