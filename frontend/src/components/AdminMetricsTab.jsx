// frontend/src/components/AdminMetricsTab.jsx
import React, { useEffect, useState } from "react";
import {
  getDownloadsSummary,
  getViewsSummary,
  getLoginsSummary,
} from "../services/metricsService";

export function AdminMetricsTab() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const [downloads, setDownloads] = useState(null);
  const [views, setViews] = useState(null);
  const [logins, setLogins] = useState(null);

  async function loadMetrics() {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (start) params.start = start;
      if (end) params.end = end;

      const [dw, vw, lg] = await Promise.all([
        getDownloadsSummary(params),
        getViewsSummary(params),
        getLoginsSummary(params),
      ]);

      setDownloads(dw);
      setViews(vw);
      setLogins(lg);
    } catch (err) {
      console.error("[AdminMetricsTab] Erro ao carregar métricas:", err);
      setError("Erro ao carregar métricas. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMetrics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Métricas</h2>
        <p className="admin-card-subtitle">
          Acompanhe desempenho de downloads, views e logins.
        </p>
      </div>

      {/* Filtros de período */}
      <div className="admin-filters-row">
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <label className="admin-filter-label">Início</label>
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="admin-input"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <label className="admin-filter-label">Fim</label>
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="admin-input"
          />
        </div>

        <button
          type="button"
          onClick={loadMetrics}
          className="admin-button-primary"
        >
          Aplicar filtro
        </button>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {loading && (
        <div className="admin-loading" style={{ marginTop: "0.75rem" }}>
          Carregando métricas...
        </div>
      )}

      {!loading && (
        <div className="admin-grid-3" style={{ marginTop: "1rem", gap: "1rem" }}>
          {/* Downloads */}
          <div className="admin-stat-card">
            <h3>Downloads</h3>
            <p className="admin-stat-main">
              {downloads?.total_downloads ?? 0}
            </p>
            <p className="admin-stat-line">
              Visitantes:{" "}
              <strong>{downloads?.total_visitantes ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Membros: <strong>{downloads?.total_membros ?? 0}</strong>
            </p>

            {downloads?.por_segmento?.length > 0 && (
              <div className="admin-stat-subblock">
                <p className="admin-stat-caption">Top segmentos (downloads)</p>
                <ul className="admin-mini-list">
                  {downloads.por_segmento.slice(0, 5).map((seg) => (
                    <li key={seg.segmento}>
                      <span>{seg.segmento}</span>
                      <span>{seg.total}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {downloads?.top_pdfs?.length > 0 && (
              <div className="admin-stat-subblock">
                <p className="admin-stat-caption">Top PDFs</p>
                <ul className="admin-mini-list">
                  {downloads.top_pdfs.slice(0, 3).map((pdf) => (
                    <li key={pdf.pdf_id}>
                      <span title={pdf.pdf_nome}>
                        {pdf.pdf_nome.length > 26
                          ? pdf.pdf_nome.slice(0, 24) + "..."
                          : pdf.pdf_nome}
                      </span>
                      <span>{pdf.total}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Views */}
          <div className="admin-stat-card">
            <h3>Views de artigos</h3>
            <p className="admin-stat-main">
              {views?.total_views ?? 0}
            </p>
            <p className="admin-stat-line">
              Visitantes:{" "}
              <strong>{views?.total_visitantes ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Membros: <strong>{views?.total_membros ?? 0}</strong>
            </p>

            {views?.por_segmento?.length > 0 && (
              <div className="admin-stat-subblock">
                <p className="admin-stat-caption">Top segmentos (views)</p>
                <ul className="admin-mini-list">
                  {views.por_segmento.slice(0, 5).map((seg) => (
                    <li key={seg.segmento}>
                      <span>{seg.segmento}</span>
                      <span>{seg.total}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {views?.top_artigos?.length > 0 && (
              <div className="admin-stat-subblock">
                <p className="admin-stat-caption">Top artigos</p>
                <ul className="admin-mini-list">
                  {views.top_artigos.slice(0, 3).map((art) => (
                    <li key={art.artigo_id}>
                      <span title={art.artigo_titulo}>
                        {art.artigo_titulo.length > 26
                          ? art.artigo_titulo.slice(0, 24) + "..."
                          : art.artigo_titulo}
                      </span>
                      <span>{art.total}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Logins */}
          <div className="admin-stat-card">
            <h3>Logins</h3>
            <p className="admin-stat-main">
              {logins?.total_attempts ?? 0}
            </p>
            <p className="admin-stat-line">
              Sucesso:{" "}
              <strong>{logins?.total_success ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Falhas:{" "}
              <strong>{logins?.total_failed ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Usuários únicos (sucesso):{" "}
              <strong>{logins?.usuarios_unicos_sucesso ?? 0}</strong>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
