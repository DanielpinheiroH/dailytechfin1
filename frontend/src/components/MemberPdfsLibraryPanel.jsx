// frontend/src/components/MemberPdfsLibraryPanel.jsx
import React, { useEffect, useState } from "react";
import { getMyPdfs, getMyDownloads } from "../services/memberService";

function formatDate(dateString) {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString("pt-BR");
}

export function MemberPdfsLibraryPanel() {
  const [pdfs, setPdfs] = useState([]);
  const [downloads, setDownloads] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [segmento, setSegmento] = useState("");
  const [categoria, setCategoria] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");

        // carrega PDFs disponíveis + histórico de downloads
        const [pdfList, downloadList] = await Promise.all([
          getMyPdfs(),
          getMyDownloads(),
        ]);

        setPdfs(pdfList || []);
        setDownloads(downloadList || []);
      } catch (err) {
        console.error(
          "[MemberPdfsLibraryPanel] Erro ao carregar biblioteca:",
          err
        );
        setError(
          "Erro ao carregar a biblioteca de PDFs. Tente novamente mais tarde."
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  // -----------------------------------------------------------
  // Map de contagem de downloads por PDF
  // -----------------------------------------------------------

  const downloadCounts = {};
  downloads.forEach((d) => {
    const key =
      d.pdf_id ??
      d.pdfId ??
      d.id_pdf ??
      d.pdf_slug ??
      d.slug ??
      d.pdf_nome ??
      d.pdf_name ??
      d.filename ??
      null;

    if (!key) return;
    downloadCounts[key] = (downloadCounts[key] || 0) + 1;
  });

  const getPdfKey = (pdf) =>
    pdf.id ??
    pdf.pdf_id ??
    pdf.slug ??
    pdf.pdf_slug ??
    pdf.nome ??
    pdf.nome_pdf ??
    "";

  // -----------------------------------------------------------
  // Filtros em memória
  // -----------------------------------------------------------

  const filteredPdfs = pdfs.filter((pdf) => {
    const texto =
      (pdf.nome ||
        pdf.nome_pdf ||
        pdf.titulo ||
        pdf.titulo_pdf ||
        pdf.descricao ||
        "") + "";

    const matchSearch = search
      ? texto.toLowerCase().includes(search.toLowerCase())
      : true;

    const seg = (pdf.segmento || pdf.segment || "").toString();
    const matchSegmento = segmento ? seg === segmento : true;

    const cat = (pdf.categoria || pdf.category || "").toString();
    const matchCategoria = categoria ? cat === categoria : true;

    return matchSearch && matchSegmento && matchCategoria;
  });

  // listas únicas para selects
  const segmentosUnicos = Array.from(
    new Set(
      pdfs
        .map((p) => p.segmento || p.segment || "")
        .filter(Boolean)
    )
  ).sort();

  const categoriasUnicas = Array.from(
    new Set(
      pdfs
        .map((p) => p.categoria || p.category || "")
        .filter(Boolean)
    )
  ).sort();

  // -----------------------------------------------------------
  // Download handler
  // -----------------------------------------------------------

  function handleDownload(pdf) {
    const key = getPdfKey(pdf);
    console.log("[MemberPdfsLibraryPanel] Download PDF:", pdf, "key:", key);

    // tenta usar rota de download do backend (pra logar métrica)
    const url =
      pdf.download_path ||
      pdf.download_url ||
      (pdf.id ? `/pdfs/${pdf.id}/download` : null);

    if (!url) {
      alert("Não foi possível determinar a URL de download deste PDF.");
      return;
    }

    window.open(url, "_blank");
  }

  // -----------------------------------------------------------
  // Render
  // -----------------------------------------------------------

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Biblioteca de PDFs</h2>
        <p className="admin-card-subtitle">
          Encontre e baixe os materiais liberados para a sua conta.
        </p>
      </div>

      {/* Filtros */}
      <div className="admin-filters-row">
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Busca</label>
          <input
            type="text"
            placeholder="Nome, descrição, tema..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-input"
          />
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Segmento</label>
          <select
            value={segmento}
            onChange={(e) => setSegmento(e.target.value)}
            className="admin-input"
          >
            <option value="">Todos</option>
            {segmentosUnicos.map((seg) => (
              <option key={seg} value={seg}>
                {seg}
              </option>
            ))}
          </select>
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Categoria</label>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="admin-input"
          >
            <option value="">Todas</option>
            {categoriasUnicas.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {loading ? (
        <div className="admin-loading" style={{ marginTop: "0.75rem" }}>
          Carregando biblioteca...
        </div>
      ) : filteredPdfs.length === 0 ? (
        <div className="admin-empty" style={{ marginTop: "0.75rem" }}>
          Nenhum PDF encontrado para os filtros selecionados.
        </div>
      ) : (
        <div
          style={{
            marginTop: "0.75rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "0.85rem",
          }}
        >
          {filteredPdfs.map((pdf) => {
            const key = getPdfKey(pdf);
            const count =
              downloadCounts[key] ??
              downloadCounts[pdf.slug] ??
              downloadCounts[pdf.nome] ??
              0;

            const jaBaixou = count > 0;

            const nome =
              pdf.nome || pdf.nome_pdf || pdf.titulo || pdf.titulo_pdf || "";
            const segmentoLabel = pdf.segmento || pdf.segment || "Sem segmento";
            const categoriaLabel =
              pdf.categoria || pdf.category || "Sem categoria";
            const dataLabel =
              pdf.updated_at || pdf.created_at || pdf.data || null;

            return (
              <div
                key={pdf.id || key}
                className="admin-stat-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <h3
                    style={{
                      fontSize: "0.95rem",
                      fontWeight: 600,
                      marginBottom: "0.35rem",
                    }}
                  >
                    {nome}
                  </h3>
                  <p
                    style={{
                      fontSize: "0.8rem",
                      color: "#9ca3af",
                      marginBottom: "0.35rem",
                    }}
                  >
                    {pdf.descricao || pdf.description || "Sem descrição."}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "0.25rem",
                      marginBottom: "0.35rem",
                    }}
                  >
                    <span className="admin-badge-secondary">
                      {segmentoLabel}
                    </span>
                    <span className="admin-badge-secondary">
                      {categoriaLabel}
                    </span>
                    {dataLabel && (
                      <span className="admin-badge-secondary">
                        Atualizado em {formatDate(dataLabel)}
                      </span>
                    )}
                  </div>

                  {jaBaixou ? (
                    <p
                      style={{
                        fontSize: "0.8rem",
                        color: "#22c55e",
                        marginBottom: "0.25rem",
                      }}
                    >
                      ✅ Você já baixou este PDF{" "}
                      <strong>{count}</strong>{" "}
                      {count === 1 ? "vez" : "vezes"}.
                    </p>
                  ) : (
                    <p
                      style={{
                        fontSize: "0.8rem",
                        color: "#9ca3af",
                        marginBottom: "0.25rem",
                      }}
                    >
                      Ainda não baixado por você.
                    </p>
                  )}
                </div>

                <div style={{ marginTop: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => handleDownload(pdf)}
                    className="admin-button-primary"
                    style={{ width: "100%" }}
                  >
                    Baixar PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
