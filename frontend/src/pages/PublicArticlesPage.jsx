// frontend/src/pages/PublicArticlesPage.jsx
import React, { useEffect, useState } from "react";
import { api } from "../services/api";

// ---------- ESTILOS BÁSICOS ----------

const pageWrapper = {
  minHeight: "100vh",
  background:
    "radial-gradient(circle at top left, #1d4ed8 0, #020617 45%, #020617 100%)",
  padding: "2.5rem 1.25rem",
  boxSizing: "border-box",
};

const inner = {
  maxWidth: "1120px",
  margin: "0 auto",
  color: "#f9fafb",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif",
};

// ---------- HEADER / HERO ----------

const headerBox = {
  marginBottom: "1.75rem",
};

const pill = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.4rem",
  padding: "0.2rem 0.65rem",
  borderRadius: "999px",
  fontSize: "0.7rem",
  fontWeight: 500,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  background: "rgba(15, 23, 42, 0.85)",
  border: "1px solid rgba(148, 163, 184, 0.6)",
  color: "#e5e7eb",
  marginBottom: "0.6rem",
};

const pillDot = {
  width: "0.4rem",
  height: "0.4rem",
  borderRadius: "999px",
  background: "#22c55e",
};

const titleRow = {
  display: "flex",
  alignItems: "flex-end",
  justifyContent: "space-between",
  gap: "1rem",
  flexWrap: "wrap",
};

const titleStyle = {
  fontSize: "1.85rem",
  fontWeight: 800,
  letterSpacing: "-0.03em",
  color: "#f9fafb",
  marginBottom: "0.25rem",
};

const subtitleStyle = {
  fontSize: "0.95rem",
  color: "#e5e7eb",
  maxWidth: "620px",
  lineHeight: 1.5,
};

const smallHintTop = {
  fontSize: "0.75rem",
  color: "#cbd5f5",
  opacity: 0.9,
};

const searchRow = {
  marginTop: "1.25rem",
  display: "flex",
  gap: "0.75rem",
  flexWrap: "wrap",
};

const searchInput = {
  flex: 1,
  minWidth: "220px",
  background: "rgba(15, 23, 42, 0.95)",
  borderRadius: "999px",
  border: "1px solid rgba(148, 163, 184, 0.7)",
  padding: "0.45rem 0.9rem",
  fontSize: "0.8rem",
  color: "#e5e7eb",
  outline: "none",
};

const filterSelect = {
  minWidth: "150px",
  background: "rgba(15, 23, 42, 0.95)",
  borderRadius: "999px",
  border: "1px solid rgba(148, 163, 184, 0.7)",
  padding: "0.45rem 0.9rem",
  fontSize: "0.8rem",
  color: "#e5e7eb",
  outline: "none",
  appearance: "none",
};

// ---------- LAYOUT GRID ----------

const layoutGridBase = {
  display: "grid",
  gap: "1.25rem",
  alignItems: "stretch",
  marginTop: "0.5rem",
};

// ---------- CAIXA LISTA ----------

const listBox = {
  background: "#020617",
  borderRadius: "0.9rem",
  border: "1px solid #1f2937",
  padding: "0.9rem 0.85rem",
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
  maxHeight: "70vh",
  overflow: "auto",
};

const listHeader = {
  padding: "0.25rem 0.35rem 0.55rem",
  borderBottom: "1px solid #111827",
  marginBottom: "0.25rem",
};

const listTitle = {
  fontSize: "0.85rem",
  fontWeight: 600,
  color: "#e5e7eb",
};

const listHint = {
  fontSize: "0.75rem",
  color: "#9ca3af",
};

const itemBoxBase = {
  borderRadius: "0.6rem",
  padding: "0.6rem 0.6rem",
  cursor: "pointer",
  border: "1px solid transparent",
  background:
    "radial-gradient(circle at top left, rgba(37, 99, 235, 0.12), rgba(15, 23, 42, 0.95))",
  transition:
    "background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, transform 0.08s ease",
};

const itemBoxHover = {
  borderColor: "rgba(96, 165, 250, 0.7)",
  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.8)",
  transform: "translateY(-1px)",
};

const itemBoxActiveExtra = {
  background:
    "radial-gradient(circle at top left, rgba(37, 99, 235, 0.3), rgba(15, 23, 42, 1))",
  borderColor: "#60a5fa",
  boxShadow: "0 0 0 1px rgba(96, 165, 250, 0.65)",
};

const itemTitleRow = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "0.4rem",
  marginBottom: "0.1rem",
};

const itemTitle = {
  fontSize: "0.85rem",
  fontWeight: 600,
  color: "#e5e7eb",
};

const itemBadge = {
  fontSize: "0.7rem",
  padding: "0.1rem 0.4rem",
  borderRadius: "999px",
  border: "1px solid rgba(56, 189, 248, 0.7)",
  color: "#7dd3fc",
  background: "rgba(8, 47, 73, 0.7)",
  whiteSpace: "nowrap",
};

const itemMeta = {
  fontSize: "0.7rem",
  color: "#9ca3af",
  display: "flex",
  gap: "0.75rem",
  flexWrap: "wrap",
};

const itemSummary = {
  marginTop: "0.2rem",
  fontSize: "0.75rem",
  color: "#e5e7eb",
  opacity: 0.9,
};

const itemFooter = {
  marginTop: "0.3rem",
  fontSize: "0.72rem",
  color: "#93c5fd",
  display: "inline-flex",
  alignItems: "center",
  gap: "0.25rem",
};

// ---------- CAIXA DETALHE ----------

const detailBox = {
  background: "#f9fafb",
  borderRadius: "0.9rem",
  border: "1px solid #e5e7eb",
  padding: "1.25rem 1.5rem",
  minHeight: "70vh",
  display: "flex",
  flexDirection: "column",
  color: "#020617",
};

const detailTitle = {
  fontSize: "1.3rem",
  fontWeight: 800,
  marginBottom: "0.3rem",
  color: "#020617",
};

const detailMeta = {
  fontSize: "0.8rem",
  color: "#6b7280",
  marginBottom: "0.75rem",
  display: "flex",
  gap: "0.75rem",
  flexWrap: "wrap",
};

const detailSegment = {
  padding: "0.15rem 0.5rem",
  borderRadius: "999px",
  fontSize: "0.7rem",
  border: "1px solid #1d4ed8",
  color: "#1d4ed8",
  background: "rgba(219, 234, 254, 0.8)",
};

const detailContentWrapper = {
  flex: 1,
  overflow: "auto",
  paddingRight: "0.25rem",
  marginTop: "0.5rem",
};

const detailContent = {
  fontSize: "0.9rem",
  lineHeight: 1.7,
  color: "#111827",
};

const emptyState = {
  fontSize: "0.85rem",
  color: "#9ca3af",
};

const errorText = {
  ...emptyState,
  color: "#fecaca",
};

// ---------- HELPERS ----------

// helper pra extrair um resuminho do HTML
function extractSummary(html) {
  if (!html) return "";
  const tmp = html.replace(/<[^>]+>/g, " ");
  const clean = tmp.replace(/\s+/g, " ").trim();
  if (clean.length <= 200) return clean;
  return clean.slice(0, 200) + "…";
}

function isRecent(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  const diffMs = now - d;
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays <= 7; // últimos 7 dias
}

// ---------- COMPONENTE PRINCIPAL ----------

export function PublicArticlesPage() {
  const [articles, setArticles] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [errorList, setErrorList] = useState(null);

  const [selectedId, setSelectedId] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [errorDetail, setErrorDetail] = useState(null);

  const [search, setSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState("all");
  const [isNarrow, setIsNarrow] = useState(
    typeof window !== "undefined" ? window.innerWidth < 900 : false,
  );

  // responsividade simples (muda grid de 2 colunas pra 1)
  useEffect(() => {
    function handleResize() {
      setIsNarrow(window.innerWidth < 900);
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // carrega lista de artigos publicados
  async function loadArticles() {
    try {
      setLoadingList(true);
      setErrorList(null);
      const { data } = await api.get("/articles");
      const list = Array.isArray(data) ? data : [];

      // ordena do mais recente para o mais antigo
      list.sort((a, b) => {
        const da = a.created_at ? new Date(a.created_at).getTime() : 0;
        const db = b.created_at ? new Date(b.created_at).getTime() : 0;
        return db - da;
      });

      setArticles(list);

      // se ainda não há selecionado, pega o primeiro
      if (!selectedId && list.length > 0) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      console.error("[PublicArticlesPage] Erro ao listar artigos:", err);
      const apiError = err?.response?.data?.error;
      setErrorList(apiError || "Erro ao carregar relatórios públicos.");
    } finally {
      setLoadingList(false);
    }
  }

  // carrega detalhe quando muda selectedId
  async function loadArticleDetail(id) {
    if (!id) return;
    try {
      setLoadingDetail(true);
      setErrorDetail(null);
      setSelectedArticle(null);

      const { data } = await api.get(`/articles/${id}`);
      setSelectedArticle(data);
    } catch (err) {
      console.error("[PublicArticlesPage] Erro ao buscar artigo:", err);
      const apiError = err?.response?.data?.error;
      setErrorDetail(apiError || "Não foi possível carregar o relatório.");
    } finally {
      setLoadingDetail(false);
    }
  }

  // primeira carga
  useEffect(() => {
    loadArticles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // quando selectedId muda, carrega conteúdo
  useEffect(() => {
    if (selectedId) {
      loadArticleDetail(selectedId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  // segments únicos pra filtro
  const segments = Array.from(
    new Set(
      (articles || [])
        .map((a) => a.segment)
        .filter((s) => s && String(s).trim().length > 0),
    ),
  );

  // aplica busca + filtro
  const filteredArticles = (articles || []).filter((article) => {
    const matchesSearch =
      !search ||
      article.title?.toLowerCase().includes(search.toLowerCase()) ||
      article.segment?.toLowerCase().includes(search.toLowerCase());
    const matchesSegment =
      segmentFilter === "all" ||
      !segmentFilter ||
      article.segment === segmentFilter;
    return matchesSearch && matchesSegment;
  });

  return (
    <div style={pageWrapper}>
      <div style={inner}>
        {/* HEADER / HERO */}
        <header style={headerBox}>
          <div style={pill}>
            <span style={pillDot} />
            <span>DailyTechFin · Conteúdo aberto</span>
          </div>

          <div style={titleRow}>
            <div>
              <h1 style={titleStyle}>Relatórios e artigos públicos</h1>
              <p style={subtitleStyle}>
                Uma seleção dos principais relatórios, análises e materiais
                produzidos pelo DailyTechFin. Navegue pela lista ao lado, filtre
                por tema e acompanhe as leituras em tempo real.
              </p>
            </div>
            <div style={smallHintTop}>
              Atualizado automaticamente conforme novos relatórios são
              publicados.
            </div>
          </div>

          <div style={searchRow}>
            <input
              type="text"
              placeholder="Buscar por título ou segmento (ex: câmbio, renda fixa, ações)…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={searchInput}
            />
            <select
              style={filterSelect}
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
            >
              <option value="all">Todos os segmentos</option>
              {segments.map((seg) => (
                <option key={seg} value={seg}>
                  {seg}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* GRID PRINCIPAL */}
        <div
          style={{
            ...layoutGridBase,
            gridTemplateColumns: isNarrow
              ? "minmax(0, 1fr)"
              : "minmax(0, 1.6fr) minmax(0, 2fr)",
          }}
        >
          {/* LISTA DE RELATÓRIOS */}
          <section style={listBox}>
            <div style={listHeader}>
              <div style={listTitle}>Relatórios recentes</div>
              <div style={listHint}>
                {loadingList
                  ? "Carregando..."
                  : "Clique em um relatório para abrir a leitura ao lado."}
              </div>
            </div>

            {errorList && <div style={errorText}>{errorList}</div>}

            {!loadingList &&
              !errorList &&
              (!filteredArticles || filteredArticles.length === 0) && (
                <div style={emptyState}>
                  Nenhum relatório encontrado com os filtros atuais.
                </div>
              )}

            {!loadingList &&
              !errorList &&
              filteredArticles &&
              filteredArticles.map((article) => {
                const createdAt = article.created_at
                  ? new Date(article.created_at)
                  : null;
                const dateLabel = createdAt
                  ? createdAt.toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })
                  : null;

                const isActive = selectedId === article.id;
                const recent = isRecent(article.created_at);

                return (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => setSelectedId(article.id)}
                    style={{
                      ...itemBoxBase,
                      ...(isActive ? itemBoxActiveExtra : {}),
                      textAlign: "left",
                    }}
                    onMouseEnter={(e) => {
                      Object.assign(e.currentTarget.style, itemBoxHover);
                    }}
                    onMouseLeave={(e) => {
                      Object.assign(e.currentTarget.style, {
                        borderColor: isActive
                          ? itemBoxActiveExtra.borderColor
                          : "transparent",
                        boxShadow: isActive
                          ? itemBoxActiveExtra.boxShadow
                          : "none",
                        transform: "translateY(0)",
                      });
                    }}
                  >
                    <div style={itemTitleRow}>
                      <div style={itemTitle}>{article.title}</div>
                      <div style={{ display: "flex", gap: "0.25rem" }}>
                        {article.segment && (
                          <span style={itemBadge}>{article.segment}</span>
                        )}
                        {recent && (
                          <span
                            style={{
                              ...itemBadge,
                              borderColor: "rgba(34, 197, 94, 0.9)",
                              color: "#bbf7d0",
                              background: "rgba(22, 101, 52, 0.7)",
                            }}
                          >
                            Novo
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={itemMeta}>
                      {dateLabel && <span>{dateLabel}</span>}
                      <span>
                        {article.views_count ?? 0}{" "}
                        {article.views_count === 1
                          ? "visualização"
                          : "visualizações"}
                      </span>
                    </div>
                    {article.content && (
                      <div style={itemSummary}>
                        {extractSummary(article.content)}
                      </div>
                    )}
                    <div style={itemFooter}>
                      Ler relatório completo
                      <span aria-hidden="true">↗</span>
                    </div>
                  </button>
                );
              })}
          </section>

          {/* ÁREA DE LEITURA DO RELATÓRIO */}
          <section style={detailBox}>
            {!selectedId && (
              <div style={emptyState}>
                Selecione um relatório na lista ao lado para visualizar aqui.
              </div>
            )}

            {selectedId && (
              <>
                {loadingDetail && (
                  <div style={emptyState}>Carregando relatório...</div>
                )}

                {errorDetail && <div style={errorText}>{errorDetail}</div>}

                {!loadingDetail && !errorDetail && selectedArticle && (
                  <>
                    <h2 style={detailTitle}>{selectedArticle.title}</h2>

                    <div style={detailMeta}>
                      {selectedArticle.created_at && (
                        <span>
                          {new Date(
                            selectedArticle.created_at,
                          ).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </span>
                      )}
                      {selectedArticle.segment && (
                        <span style={detailSegment}>
                          {selectedArticle.segment}
                        </span>
                      )}
                      <span>
                        {selectedArticle.views_count ?? 0}{" "}
                        {selectedArticle.views_count === 1
                          ? "visualização"
                          : "visualizações"}
                      </span>
                    </div>

                    <div style={detailContentWrapper}>
                      <div
                        style={detailContent}
                        // conteúdo já vem em HTML do seu editor (Lexical)
                        dangerouslySetInnerHTML={{
                          __html: selectedArticle.content || "",
                        }}
                      />
                    </div>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default PublicArticlesPage;
