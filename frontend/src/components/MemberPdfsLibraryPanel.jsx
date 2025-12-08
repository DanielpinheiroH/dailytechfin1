// frontend/src/components/MemberPdfsLibraryPanel.jsx
import React, { useEffect, useState } from "react";
import { getMyPdfs } from "../services/memberService";

export function MemberPdfsLibraryPanel() {
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // filtros
  const [search, setSearch] = useState("");
  const [segmento, setSegmento] = useState("");
  const [categoria, setCategoria] = useState("");

  async function loadPdfs() {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (search) params.search = search;
      if (segmento) params.segmento = segmento;
      if (categoria) params.categoria = categoria;

      const rows = await getMyPdfs(params);
      setPdfs(rows || []);
    } catch (err) {
      console.error("[MemberPdfsLibraryPanel] Erro ao carregar PDFs:", err);
      setError("Erro ao carregar a biblioteca de PDFs. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPdfs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmitFilters(e) {
    e.preventDefault();
    loadPdfs();
  }

  // helper pra extrair campos com fallback
  function getPdfTitle(pdf) {
    return (
      pdf.titulo ||
      pdf.title ||
      pdf.nome ||
      pdf.name ||
      pdf.slug ||
      "PDF sem título"
    );
  }

  function getPdfSegmento(pdf) {
    return pdf.segmento || pdf.segment || pdf.tag_segmento || "-";
  }

  function getPdfCategoria(pdf) {
    return (
      pdf.categoria || pdf.category || pdf.tipo || pdf.tipo_pdf || "Geral"
    );
  }

  function getPdfDescricao(pdf) {
    return pdf.descricao || pdf.description || pdf.resumo || "";
  }

  function getPdfUpdatedAt(pdf) {
    return (
      pdf.updated_at ||
      pdf.created_at ||
      pdf.publicado_em ||
      pdf.data_publicacao ||
      null
    );
  }

  function formatDate(dateString) {
    if (!dateString) return "-";
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString("pt-BR");
  }

  function getPdfDownloadUrl(pdf) {
    // tente todas as possibilidades comuns
    return (
      pdf.download_url ||
      pdf.url ||
      pdf.link_download ||
      pdf.link ||
      pdf.href ||
      null
    );
  }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Biblioteca de PDFs</h2>
        <p className="admin-card-subtitle">
          Encontre rapidamente os materiais disponíveis para a sua conta.
        </p>
      </div>

      {/* Filtros */}
      <form
        onSubmit={handleSubmitFilters}
        className="admin-filters-row"
        style={{ alignItems: "flex-end" }}
      >
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Buscar</label>
          <input
            type="text"
            placeholder="Nome do PDF, palavra-chave..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-input"
          />
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Segmento</label>
          <input
            type="text"
            placeholder="Ex: Renda Fixa, Ações..."
            value={segmento}
            onChange={(e) => setSegmento(e.target.value)}
            className="admin-input"
          />
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Categoria</label>
          <input
            type="text"
            placeholder="Ex: Relatório, Guia, Planilha..."
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="admin-input"
          />
        </div>

        <button
          type="submit"
          className="admin-button-primary"
          style={{ whiteSpace: "nowrap" }}
        >
          Aplicar filtros
        </button>
      </form>

      {error && <div className="admin-alert-error">{error}</div>}

      {loading ? (
        <div className="admin-loading" style={{ marginTop: "0.75rem" }}>
          Carregando biblioteca...
        </div>
      ) : pdfs.length === 0 ? (
        <div className="admin-empty" style={{ marginTop: "0.75rem" }}>
          Nenhum PDF encontrado para os filtros selecionados.
        </div>
      ) : (
        <div className="admin-table-wrapper" style={{ marginTop: "0.75rem" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>PDF</th>
                <th>Segmento</th>
                <th>Categoria</th>
                <th>Atualizado em</th>
                <th style={{ width: "120px" }}>Ação</th>
              </tr>
            </thead>
            <tbody>
              {pdfs.map((pdf) => {
                const title = getPdfTitle(pdf);
                const seg = getPdfSegmento(pdf);
                const cat = getPdfCategoria(pdf);
                const desc = getPdfDescricao(pdf);
                const updatedAt = getPdfUpdatedAt(pdf);
                const downloadUrl = getPdfDownloadUrl(pdf);

                return (
                  <tr key={pdf.id || pdf.pdf_id || pdf.slug || title}>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.1rem",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.9rem",
                            fontWeight: 500,
                          }}
                          title={title}
                        >
                          {title.length > 60
                            ? title.slice(0, 58) + "..."
                            : title}
                        </span>
                        {desc && (
                          <span
                            style={{
                              fontSize: "0.75rem",
                              color: "#9ca3af",
                            }}
                            title={desc}
                          >
                            {desc.length > 80
                              ? desc.slice(0, 78) + "..."
                              : desc}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>{seg}</td>
                    <td>{cat}</td>
                    <td>{formatDate(updatedAt)}</td>
                    <td>
                      {downloadUrl ? (
                        <a
                          href={downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-button-link"
                        >
                          Baixar
                        </a>
                      ) : (
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: "#9ca3af",
                          }}
                        >
                          Sem link
                        </span>
                      )}
                    </td>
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
