// frontend/src/components/AdminArticlesTab.jsx
import React, { useEffect, useState } from "react";
import {
  listArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  attachPdfsToArticle,
} from "../services/articlesService";
import { listPdfs } from "../services/pdfsService"; // ajuste o nome se for diferente

const ACCESS_RULE_OPTIONS = [
  { value: "free", label: "Livre" },
  { value: "requires_signup", label: "Exige cadastro" },
  { value: "members_only", label: "Apenas membros" },
];

export function AdminArticlesTab() {
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState([]);
  const [error, setError] = useState("");

  // filtros
  const [q, setQ] = useState("");
  const [segment, setSegment] = useState("");
  const [status, setStatus] = useState("");
  const [accessRuleFilter, setAccessRuleFilter] = useState("");

  // paginação simples (por enquanto fixo)
  const [limit] = useState(50);
  const [offset] = useState(0);

  // modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);

  // campos do form
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [segmentField, setSegmentField] = useState("");
  const [statusField, setStatusField] = useState("draft");
  const [accessRule, setAccessRule] = useState("free");

  // PDFs para vincular
  const [allPdfs, setAllPdfs] = useState([]);
  const [selectedPdfIds, setSelectedPdfIds] = useState([]);

  function resetForm() {
    setTitle("");
    setSlug("");
    setSegmentField("");
    setStatusField("draft");
    setAccessRule("free");
    setSelectedPdfIds([]);
    setEditingArticle(null);
  }

  function openCreateModal() {
    resetForm();
    setIsModalOpen(true);
  }

  function openEditModal(article) {
    setEditingArticle(article);
    setTitle(article.title || "");
    setSlug(article.slug || "");
    setSegmentField(article.segment || "");
    setStatusField(article.status || "draft");
    setAccessRule(article.access_rule || "free");
    // se o back devolver algo como article.pdf_ids, já pré-seleciona
    setSelectedPdfIds(article.pdf_ids || []);
    setIsModalOpen(true);
  }

  async function loadArticles() {
    try {
      setLoading(true);
      setError("");

      const data = await listArticles({
        q,
        segment: segment || undefined,
        status: status || undefined,
        access_rule: accessRuleFilter || undefined,
        limit,
        offset,
      });

      setArticles(data.data || []);
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao listar artigos:", err);
      setError("Erro ao carregar artigos.");
    } finally {
      setLoading(false);
    }
  }

  async function loadPdfs() {
    try {
      const data = await listPdfs({
        // se sua API aceitar filtros, coloque aqui; senão só lista tudo
        limit: 500,
        offset: 0,
      });
      // assumindo { data: [...] }
      setAllPdfs(data.data || data || []);
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao listar PDFs:", err);
      // não precisa travar a tela por causa disso
    }
  }

  useEffect(() => {
    loadArticles();
    loadPdfs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmitForm(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        segment: segmentField.trim() || undefined,
        status: statusField,
        access_rule: accessRule,
      };

      let saved;
      if (editingArticle) {
        saved = await updateArticle(editingArticle.id, payload);
      } else {
        saved = await createArticle(payload);
      }

      // vincular PDFs (se houver)
      if (selectedPdfIds && selectedPdfIds.length > 0) {
        try {
          await attachPdfsToArticle(saved.id, selectedPdfIds);
        } catch (attachErr) {
          console.error(
            "[AdminArticlesTab] Erro ao vincular PDFs ao artigo:",
            attachErr
          );
          // não vou dar erro fatal aqui, mas poderia exibir um aviso
        }
      }

      setIsModalOpen(false);
      resetForm();
      await loadArticles();
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao salvar artigo:", err);
      setError("Erro ao salvar artigo. Verifique os campos obrigatórios.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteArticle(article) {
    if (
      !window.confirm(
        `Tem certeza que deseja excluir o artigo "${article.title}"?`
      )
    ) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      await deleteArticle(article.id);
      await loadArticles();
    } catch (err) {
      console.error("[AdminArticlesTab] Erro ao excluir artigo:", err);
      setError("Erro ao excluir artigo.");
    } finally {
      setLoading(false);
    }
  }

  function togglePdfSelection(id) {
    setSelectedPdfIds((current) =>
      current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id]
    );
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    loadArticles();
  }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Artigos</h2>
        <p className="admin-card-subtitle">
          Criar, editar e excluir artigos; definir regras de acesso e anexar PDFs.
        </p>
      </div>

      {/* Filtros */}
      <form className="admin-filters-row" onSubmit={handleFilterSubmit}>
        <input
          type="text"
          placeholder="Buscar por título ou slug..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="admin-input"
        />

        <input
          type="text"
          placeholder="Segmento (ex: bancos, corretoras...)"
          value={segment}
          onChange={(e) => setSegment(e.target.value)}
          className="admin-input"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="admin-select"
        >
          <option value="">Todos os status</option>
          <option value="draft">Rascunho</option>
          <option value="published">Publicado</option>
        </select>

        <select
          value={accessRuleFilter}
          onChange={(e) => setAccessRuleFilter(e.target.value)}
          className="admin-select"
        >
          <option value="">Todas as regras</option>
          {ACCESS_RULE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button type="submit" className="admin-button-secondary">
          Filtrar
        </button>

        <button
          type="button"
          onClick={openCreateModal}
          className="admin-button-primary"
        >
          Novo artigo
        </button>
      </form>

      {error && <div className="admin-alert-error">{error}</div>}

      <div className="admin-table-wrapper">
        {loading ? (
          <div className="admin-loading">Carregando artigos...</div>
        ) : articles.length === 0 ? (
          <div className="admin-empty">
            Nenhum artigo encontrado com os filtros atuais.
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Título</th>
                <th>Slug</th>
                <th>Segmento</th>
                <th>Status</th>
                <th>Regra de acesso</th>
                <th style={{ textAlign: "right" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((a) => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.title}</td>
                  <td>{a.slug || "-"}</td>
                  <td>{a.segment || "-"}</td>
                  <td>{a.status || "-"}</td>
                  <td>
                    {(() => {
                      if (a.access_rule === "requires_signup")
                        return "Exige cadastro";
                      if (a.access_rule === "members_only")
                        return "Apenas membros";
                      return "Livre";
                    })()}
                  </td>
                  <td
                    style={{
                      textAlign: "right",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <button
                      type="button"
                      className="admin-button-ghost"
                      onClick={() => openEditModal(a)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="admin-button-danger"
                      style={{ marginLeft: "0.5rem" }}
                      onClick={() => handleDeleteArticle(a)}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal de criar/editar */}
      {isModalOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                {editingArticle ? "Editar artigo" : "Novo artigo"}
              </h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSubmitForm}
              className="admin-modal-body"
              style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
            >
              <div>
                <label className="admin-label">Título *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Slug (opcional)</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="ex: guia-definitivo-renda-fixa"
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Segmento (opcional)</label>
                <input
                  type="text"
                  value={segmentField}
                  onChange={(e) => setSegmentField(e.target.value)}
                  placeholder="bancos, corretoras, fintechs..."
                  className="admin-input"
                />
              </div>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <div style={{ flex: 1 }}>
                  <label className="admin-label">Status</label>
                  <select
                    value={statusField}
                    onChange={(e) => setStatusField(e.target.value)}
                    className="admin-select"
                  >
                    <option value="draft">Rascunho</option>
                    <option value="published">Publicado</option>
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label className="admin-label">Regra de acesso *</label>
                  <select
                    value={accessRule}
                    onChange={(e) => setAccessRule(e.target.value)}
                    className="admin-select"
                    required
                  >
                    {ACCESS_RULE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Seção de PDFs */}
              <div>
                <label className="admin-label">PDFs anexados a este artigo</label>
                <div
                  style={{
                    maxHeight: "180px",
                    overflow: "auto",
                    borderRadius: "0.5rem",
                    border: "1px solid #1f2937",
                    padding: "0.5rem 0.75rem",
                  }}
                >
                  {allPdfs.length === 0 ? (
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "#6b7280",
                      }}
                    >
                      Nenhum PDF cadastrado ainda. Use a aba "PDFs" para subir
                      arquivos e depois volte aqui para anexar.
                    </div>
                  ) : (
                    allPdfs.map((pdf) => {
                      const id = pdf.id;
                      const isChecked = selectedPdfIds.includes(id);
                      const label =
                        pdf.original_name ||
                        pdf.filename ||
                        `PDF #${pdf.id}`;
                      return (
                        <label
                          key={id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.45rem",
                            fontSize: "0.8rem",
                            color: "#e5e7eb",
                            padding: "0.25rem 0",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => togglePdfSelection(id)}
                          />
                          <span>{label}</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <div
                className="admin-modal-footer"
                style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.5rem" }}
              >
                <button
                  type="button"
                  className="admin-button-secondary"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="admin-button-primary"
                  disabled={loading}
                >
                  {loading
                    ? "Salvando..."
                    : editingArticle
                    ? "Atualizar"
                    : "Criar artigo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
