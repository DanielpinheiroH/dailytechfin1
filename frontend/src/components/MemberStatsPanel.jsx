// frontend/src/components/MemberStatsPanel.jsx
import React, { useEffect, useState } from "react";
import { getMyDownloads } from "../services/memberService";

function formatDate(dateString) {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleString("pt-BR");
}

export function MemberStatsPanel() {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");
        const rows = await getMyDownloads();
        setDownloads(rows || []);
      } catch (err) {
        console.error("[MemberStatsPanel] Erro ao carregar downloads:", err);
        setError(
          "Erro ao carregar estatísticas. Tente novamente mais tarde."
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const totalDownloads = downloads.length;

  const pdfKey = (d) =>
    d.pdf_id ??
    d.pdfId ??
    d.id_pdf ??
    d.pdf_nome ??
    d.pdf_name ??
    d.filename ??
    "";

  const distinctPdfs = new Set(downloads.map(pdfKey)).size;

  // dias em que houve pelo menos 1 download
  const diasAtivosSet = new Set(
    downloads
      .map((d) => d.downloaded_at || d.created_at || d.data_hora || d.data || "")
      .filter(Boolean)
      .map((s) => {
        const dt = new Date(s);
        if (Number.isNaN(dt.getTime())) return s.slice(0, 10);
        // só a parte da data
        return dt.toISOString().slice(0, 10);
      })
  );
  const diasAtivos = diasAtivosSet.size;

  // datas de primeiro e último download
  const orderedByDate = [...downloads].sort((a, b) => {
    const da = new Date(
      a.downloaded_at || a.created_at || a.data_hora || a.data || 0
    ).getTime();
    const db = new Date(
      b.downloaded_at || b.created_at || b.data_hora || b.data || 0
    ).getTime();
    return da - db;
  });

  const primeiroDownload =
    orderedByDate.length > 0
      ? orderedByDate[0].downloaded_at ||
        orderedByDate[0].created_at ||
        orderedByDate[0].data_hora ||
        orderedByDate[0].data
      : null;

  const ultimoDownload =
    orderedByDate.length > 0
      ? orderedByDate[orderedByDate.length - 1].downloaded_at ||
        orderedByDate[orderedByDate.length - 1].created_at ||
        orderedByDate[orderedByDate.length - 1].data_hora ||
        orderedByDate[orderedByDate.length - 1].data
      : null;

  // Top segmentos
  const segmentoCounts = {};
  downloads.forEach((d) => {
    const seg = d.segmento || d.segment || "Sem segmento";
    segmentoCounts[seg] = (segmentoCounts[seg] || 0) + 1;
  });

  const topSegmentos = Object.entries(segmentoCounts)
    .map(([segmento, total]) => ({ segmento, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Estatísticas de uso</h2>
        <p className="admin-card-subtitle">
          Um resumo rápido de como você tem usado os materiais da plataforma.
        </p>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {loading ? (
        <div className="admin-loading" style={{ marginTop: "0.75rem" }}>
          Carregando estatísticas...
        </div>
      ) : (
        <>
          {/* Cards principais */}
          <div
            className="admin-grid-3"
            style={{ marginTop: "0.75rem", gap: "1rem" }}
          >
            <div className="admin-stat-card">
              <h3>Downloads totais</h3>
              <p className="admin-stat-main">{totalDownloads}</p>
              <p className="admin-stat-line">
                PDFs diferentes: <strong>{distinctPdfs}</strong>
              </p>
            </div>

            <div className="admin-stat-card">
              <h3>Dias com atividade</h3>
              <p className="admin-stat-main">{diasAtivos}</p>
              <p className="admin-stat-line">
                Contando dias em que houve pelo menos 1 download.
              </p>
            </div>

            <div className="admin-stat-card">
              <h3>Período</h3>
              <p className="admin-stat-line">
                Primeiro download:
                <br />
                <strong>{primeiroDownload ? formatDate(primeiroDownload) : "-"}</strong>
              </p>
              <p className="admin-stat-line" style={{ marginTop: "0.3rem" }}>
                Último download:
                <br />
                <strong>{ultimoDownload ? formatDate(ultimoDownload) : "-"}</strong>
              </p>
            </div>
          </div>

          {/* Top segmentos */}
          <div style={{ marginTop: "1.25rem" }}>
            <h3
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.4rem",
              }}
            >
              Segmentos que você mais consome
            </h3>
            {topSegmentos.length === 0 ? (
              <p style={{ fontSize: "0.85rem", color: "#9ca3af" }}>
                Assim que você começar a baixar materiais, os segmentos mais
                acessados vão aparecer aqui.
              </p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Segmento</th>
                      <th style={{ width: "120px" }}>Downloads</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topSegmentos.map((seg) => (
                      <tr key={seg.segmento}>
                        <td>{seg.segmento}</td>
                        <td>{seg.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
