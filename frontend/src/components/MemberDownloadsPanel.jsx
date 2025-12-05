// frontend/src/components/MemberDownloadsPanel.jsx
import React, { useEffect, useState } from "react";
import { getMyDownloads } from "../services/memberService";

export function MemberDownloadsPanel() {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  async function loadDownloads() {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (start) params.start = start;
      if (end) params.end = end;

      const rows = await getMyDownloads(params);
      setDownloads(rows || []);
    } catch (err) {
      console.error("[MemberDownloadsPanel] Erro ao carregar downloads:", err);
      setError("Erro ao carregar histórico de downloads. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDownloads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Estatísticas simples calculadas no front
  const totalDownloads = downloads.length;
  const totalPDFsUnicos = new Set(
    downloads.map(
      (d) =>
        d.pdf_id ??
        d.pdfId ??
        d.id_pdf ??
        d.pdf_nome ??
        d.pdf_name ??
        d.filename ??
        ""
    )
  ).size;

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Histórico de downloads</h2>
        <p className="admin-card-subtitle">
          Aqui você acompanha tudo o que já baixou na plataforma.
        </p>
      </div>

      {/* Resumo rápido */}
      <div className="admin-grid-2" style={{ marginBottom: "1rem" }}>
        <div className="admin-stat-card">
          <h3>Downloads totais</h3>
          <p className="admin-stat-main">{totalDownloads}</p>
          <p className="admin-stat-line">
            PDFs diferentes: <strong>{totalPDFsUnicos}</strong>
          </p>
        </div>

        <div className="admin-stat-card">
          <h3>Dica</h3>
          <p className="admin-stat-line">
            Use o filtro de data abaixo para ver apenas os materiais de um
            período específico (por exemplo, só deste mês).
          </p>
        </div>
      </div>

      {/* Filtros de período */}
      <div className="admin-filters-row">
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Início</label>
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="admin-input"
          />
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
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
          onClick={loadDownloads}
          className="admin-button-primary"
        >
          Aplicar filtro
        </button>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {loading ? (
        <div className="admin-loading" style={{ marginTop: "0.75rem" }}>
          Carregando downloads...
        </div>
      ) : downloads.length === 0 ? (
        <div className="admin-empty" style={{ marginTop: "0.75rem" }}>
          Nenhum download encontrado para o período selecionado.
        </div>
      ) : (
        <div className="admin-table-wrapper" style={{ marginTop: "0.75rem" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Data / hora</th>
                <th>PDF</th>
                <th>Artigo</th>
                <th>Segmento</th>
              </tr>
            </thead>
            <tbody>
              {downloads.map((d) => {
                const dataHora =
                  d.downloaded_at ||
                  d.created_at ||
                  d.data_hora ||
                  d.data ||
                  "";

                const pdfNome =
                  d.pdf_nome ||
                  d.pdf_name ||
                  d.filename ||
                  d.pdf ||
                  "-";

                const artigoTitulo =
                  d.artigo_titulo ||
                  d.article_title ||
                  d.titulo_artigo ||
                  "-";

                const segmento = d.segmento || d.segment || "-";

                return (
                  <tr key={d.id || `${pdfNome}-${dataHora}`}>
                    <td>{dataHora}</td>
                    <td title={pdfNome}>
                      {pdfNome.length > 40
                        ? pdfNome.slice(0, 38) + "..."
                        : pdfNome}
                    </td>
                    <td title={artigoTitulo}>
                      {artigoTitulo.length > 40
                        ? artigoTitulo.slice(0, 38) + "..."
                        : artigoTitulo}
                    </td>
                    <td>{segmento}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
