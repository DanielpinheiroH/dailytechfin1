// frontend/src/components/AdminPDFsTab.jsx
import React, { useEffect, useState } from "react";
import { listPdfs } from "../services/pdfsService";

export function AdminPDFsTab() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);

  const [limit] = useState(50);
  const [offset] = useState(0);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const params = {
          q: q || undefined,
          limit,
          offset,
        };

        const { rows, total } = await listPdfs(params);

        if (!ignore) {
          setRows(rows || []);
          setTotal(total || 0);
        }
      } catch (err) {
        console.error("[AdminPDFsTab] Erro ao carregar PDFs:", err);
        if (!ignore) {
          setError("Erro ao carregar lista de PDFs. Tente novamente.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [q, limit, offset, refreshToken]);

  function handleRefresh() {
    setRefreshToken((x) => x + 1);
  }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Biblioteca de PDFs</h2>
        <p className="admin-card-subtitle">
          Visão geral dos materiais disponíveis para download.
        </p>
      </div>

      {/* Filtros */}
      <div className="admin-filters-row">
        <input
          type="text"
          placeholder="Buscar por nome, segmento, tipo..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="admin-input"
        />
        <button
          type="button"
          onClick={handleRefresh}
          className="admin-button-secondary"
        >
          Atualizar
        </button>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {/* Resumão simples */}
      <div
        className="admin-grid-2"
        style={{ marginTop: "0.75rem", marginBottom: "0.75rem" }}
      >
        <div className="admin-stat-card">
          <h3>Quantidade de PDFs</h3>
          <p className="admin-stat-main">{total}</p>
          <p className="admin-stat-line">
            Exibindo: <strong>{rows.length}</strong> na lista abaixo
          </p>
        </div>

        <div className="admin-stat-card">
          <h3>Observação</h3>
          <p className="admin-stat-line">
            Aqui é só uma visão geral. Depois podemos incluir upload, edição,
            status (ativo/inativo) e regras finas de acesso.
          </p>
        </div>
      </div>

      {/* Tabela */}
      <div className="admin-table-wrapper">
        {loading ? (
          <div className="admin-loading">Carregando PDFs...</div>
        ) : rows.length === 0 ? (
          <div className="admin-empty">
            Nenhum PDF encontrado com os filtros atuais.
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Segmento</th>
                <th>Tipo</th>
                <th>Downloads</th>
                <th>Link</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p, index) => {
                const id =
                  p.id ??
                  p.pdf_id ??
                  p.id_pdf ??
                  p.slug ??
                  p.filename ??
                  `pdf-${index}`;

                const nome =
                  p.nome ??
                  p.name ??
                  p.titulo ??
                  p.title ??
                  p.pdf_nome ??
                  "-";

                const segmento =
                  p.segmento ??
                  p.segment ??
                  p.categoria ??
                  p.category ??
                  "-";

                const tipo =
                  p.tipo ??
                  p.tipo_pdf ??
                  p.classificacao ??
                  p.class ??
                  "-";

                const downloadsTotal =
                  p.total_downloads ??
                  p.downloads ??
                  p.downloads_count ??
                  0;

                const url =
                  p.url ??
                  p.href ??
                  p.link ??
                  p.path ??
                  p.filename ??
                  "";

                const status =
                  p.status ??
                  (p.is_active === false
                    ? "inativo"
                    : p.is_active === true
                    ? "ativo"
                    : "-");

                return (
                  <tr key={id}>
                    <td>{id}</td>
                    <td title={nome}>
                      {nome.length > 40
                        ? nome.slice(0, 38) + "..."
                        : nome}
                    </td>
                    <td>{segmento}</td>
                    <td>{tipo}</td>
                    <td>{downloadsTotal}</td>
                    <td>
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontSize: "0.8rem" }}
                        >
                          Abrir
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
