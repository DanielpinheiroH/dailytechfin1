// frontend/src/components/MemberStatsPanel.jsx
import React, { useEffect, useState } from "react";
import { getMyDownloads, getMyStats } from "../services/memberService";

function formatDate(dateString) {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleString("pt-BR");
}

export function MemberStatsPanel() {
  const [downloads, setDownloads] = useState([]);
  const [stats, setStats] = useState({
    total_downloads: 0,
    total_pdfs: 0,
    last_30_days: 0,
    last_7_days: 0,
    today: 0,
    first_download_at: null,
    last_download_at: null,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");

        const [rows, s] = await Promise.all([getMyDownloads(), getMyStats()]);

        setDownloads(rows || []);
        setStats({
          total_downloads: s?.total_downloads ?? 0,
          total_pdfs: s?.total_pdfs ?? 0,
          last_30_days: s?.last_30_days ?? 0,
          last_7_days: s?.last_7_days ?? 0,
          today: s?.today ?? 0,
          first_download_at: s?.first_download_at ?? null,
          last_download_at: s?.last_download_at ?? null,
        });
      } catch (err) {
        console.error("[MemberStatsPanel] Erro ao carregar estatísticas:", err);
        setError(
          "Erro ao carregar estatísticas. Tente novamente mais tarde."
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  // ---------- Cálculos em cima dos downloads (front) ----------

  const pdfKey = (d) =>
    d.pdf_id ??
    d.pdfId ??
    d.id_pdf ??
    d.pdf_nome ??
    d.pdf_name ??
    d.filename ??
    "";

  const computedDistinctPdfs = new Set(downloads.map(pdfKey)).size;

  // dias em que houve pelo menos 1 download
  const diasAtivosSet = new Set(
    downloads
      .map(
        (d) =>
          d.downloaded_at || d.created_at || d.data_hora || d.data || ""
      )
      .filter(Boolean)
      .map((s) => {
        const dt = new Date(s);
        if (Number.isNaN(dt.getTime())) return s.slice(0, 10);
        return dt.toISOString().slice(0, 10); // apenas data
      })
  );
  const diasAtivos = diasAtivosSet.size;

  // datas de primeiro e último download (fallback caso o backend não mande)
  const orderedByDate = [...downloads].sort((a, b) => {
    const da = new Date(
      a.downloaded_at || a.created_at || a.data_hora || a.data || 0
    ).getTime();
    const db = new Date(
      b.downloaded_at || b.created_at || b.data_hora || b.data || 0
    ).getTime();
    return da - db;
  });

  const primeiroDownloadBackend = stats.first_download_at;
  const ultimoDownloadBackend = stats.last_download_at;

  const primeiroDownloadFallback =
    orderedByDate.length > 0
      ? orderedByDate[0].downloaded_at ||
        orderedByDate[0].created_at ||
        orderedByDate[0].data_hora ||
        orderedByDate[0].data
      : null;

  const ultimoDownloadFallback =
    orderedByDate.length > 0
      ? orderedByDate[orderedByDate.length - 1].downloaded_at ||
        orderedByDate[orderedByDate.length - 1].created_at ||
        orderedByDate[orderedByDate.length - 1].data_hora ||
        orderedByDate[orderedByDate.length - 1].data
      : null;

  const primeiroDownload = primeiroDownloadBackend || primeiroDownloadFallback;
  const ultimoDownload = ultimoDownloadBackend || ultimoDownloadFallback;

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

  // ---------- Derivados / fallback ----------

  const totalDownloads =
    stats.total_downloads && stats.total_downloads > 0
      ? stats.total_downloads
      : downloads.length;

  const distinctPdfs =
    stats.total_pdfs && stats.total_pdfs > 0
      ? stats.total_pdfs
      : computedDistinctPdfs;

  // Para mini gráfico de barras
  const maxPeriodoCount = Math.max(
    stats.today || 0,
    stats.last_7_days || 0,
    stats.last_30_days || 0,
    1
  );

  const barrasPeriodo = [
    {
      label: "Hoje",
      value: stats.today || 0,
    },
    {
      label: "Últimos 7 dias",
      value: stats.last_7_days || 0,
    },
    {
      label: "Últimos 30 dias",
      value: stats.last_30_days || 0,
    },
  ];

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
            {/* Resumo geral */}
            <div className="admin-stat-card">
              <h3>Resumo geral</h3>
              <p className="admin-stat-main">{totalDownloads}</p>
              <p className="admin-stat-line">
                PDFs diferentes: <strong>{distinctPdfs}</strong>
              </p>
            </div>

            {/* Dias ativos */}
            <div className="admin-stat-card">
              <h3>Dias com atividade</h3>
              <p className="admin-stat-main">{diasAtivos}</p>
              <p className="admin-stat-line">
                Contando dias em que houve pelo menos 1 download.
              </p>
            </div>

            {/* Período */}
            <div className="admin-stat-card">
              <h3>Período</h3>
              <p className="admin-stat-line">
                Primeiro download:
                <br />
                <strong>
                  {primeiroDownload ? formatDate(primeiroDownload) : "-"}
                </strong>
              </p>
              <p className="admin-stat-line" style={{ marginTop: "0.3rem" }}>
                Último download:
                <br />
                <strong>
                  {ultimoDownload ? formatDate(ultimoDownload) : "-"}
                </strong>
              </p>
            </div>
          </div>

          {/* Mini gráfico de barras por período */}
          <div
            style={{
              marginTop: "1.25rem",
              padding: "0.9rem 1rem",
              borderRadius: "0.75rem",
              border: "1px solid #1f2937",
              background:
                "radial-gradient(circle at top, rgba(37,99,235,0.08), #020617 70%)",
            }}
          >
            <h3
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.4rem",
              }}
            >
              Intensidade de downloads por período
            </h3>
            <p
              style={{
                fontSize: "0.8rem",
                color: "#9ca3af",
                marginBottom: "0.6rem",
              }}
            >
              Cada barra representa quantos downloads você fez em cada janela
              de tempo.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {barrasPeriodo.map((item) => {
                const largura = (item.value / maxPeriodoCount) * 100;
                return (
                  <div key={item.label}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "0.15rem",
                        fontSize: "0.8rem",
                        color: "#9ca3af",
                      }}
                    >
                      <span>{item.label}</span>
                      <span>{item.value}</span>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: "6px",
                        borderRadius: "999px",
                        background: "#020617",
                        border: "1px solid #111827",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${largura}%`,
                          borderRadius: "999px",
                          background:
                            item.label === "Hoje"
                              ? "linear-gradient(90deg, #22c55e, #16a34a)"
                              : item.label === "Últimos 7 dias"
                              ? "linear-gradient(90deg, #3b82f6, #2563eb)"
                              : "linear-gradient(90deg, #f97316, #ea580c)",
                          transition: "width 0.3s ease",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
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
