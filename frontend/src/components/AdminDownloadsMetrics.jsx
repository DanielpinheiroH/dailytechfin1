// frontend/src/components/AdminDownloadsMetrics.jsx
import React, { useEffect, useState } from "react";
import { api } from "../services/api";

function formatDate(dateString) {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleString("pt-BR");
}

export function AdminDownloadsMetrics() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // filtros
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [tipoUsuario, setTipoUsuario] = useState("all"); // all | member | visitor
  const [segmento, setSegmento] = useState("");
  const [pdfSearch, setPdfSearch] = useState("");

  async function loadDownloads() {
    try {
      setLoading(true);
      setErrorMsg(null);

      const params = {
        limit: 100,
        offset: 0,
      };

      if (start) params.start = start;
      if (end) params.end = end;
      if (segmento.trim() !== "") params.segmento = segmento.trim();
      if (pdfSearch.trim() !== "") params.q = pdfSearch.trim();

      if (tipoUsuario === "member") {
        params.tipo_usuario = "member";
      } else if (tipoUsuario === "visitor") {
        params.tipo_usuario = "visitor";
      }

      // Ajuste a rota se no backend estiver diferente
      const { data } = await api.get("/metrics/downloads", { params });
      setRows(data?.data || []);
    } catch (err) {
      console.error("[AdminDownloadsMetrics] Erro ao buscar downloads:", err);
      const apiError = err?.response?.data?.error;
      setErrorMsg(apiError || "Erro ao carregar métricas de downloads.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDownloads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleApplyFilters(e) {
    e.preventDefault();
    await loadDownloads();
  }

  return (
    <div
      style={{
        marginTop: "1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
      }}
    >
      {/* Filtros */}
      <form
        onSubmit={handleApplyFilters}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "0.75rem",
          padding: "1rem",
          borderRadius: "0.75rem",
          background: "#020617",
          border: "1px solid #1f2937",
        }}
      >
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label style={{ fontSize: "0.8rem" }}>Data inicial</label>
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: "0.375rem",
              border: "1px solid #374151",
              background: "#020617",
              color: "#e5e7eb",
              fontSize: "0.8rem",
            }}
          />
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label style={{ fontSize: "0.8rem" }}>Data final</label>
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: "0.375rem",
              border: "1px solid #374151",
              background: "#020617",
              color: "#e5e7eb",
              fontSize: "0.8rem",
            }}
          />
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label style={{ fontSize: "0.8rem" }}>Tipo de usuário</label>
          <select
            value={tipoUsuario}
            onChange={(e) => setTipoUsuario(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: "0.375rem",
              border: "1px solid #374151",
              background: "#020617",
              color: "#e5e7eb",
              fontSize: "0.8rem",
            }}
          >
            <option value="all">Todos</option>
            <option value="member">Membros (logados)</option>
            <option value="visitor">Visitantes</option>
          </select>
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label style={{ fontSize: "0.8rem" }}>Segmento</label>
          <input
            type="text"
            value={segmento}
            onChange={(e) => setSegmento(e.target.value)}
            placeholder="ex: bancos, corretoras..."
            style={{
              padding: "0.5rem",
              borderRadius: "0.375rem",
              border: "1px solid #374151",
              background: "#020617",
              color: "#e5e7eb",
              fontSize: "0.8rem",
            }}
          />
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label style={{ fontSize: "0.8rem" }}>Buscar PDF</label>
          <input
            type="text"
            value={pdfSearch}
            onChange={(e) => setPdfSearch(e.target.value)}
            placeholder="nome do PDF..."
            style={{
              padding: "0.5rem",
              borderRadius: "0.375rem",
              border: "1px solid #374151",
              background: "#020617",
              color: "#e5e7eb",
              fontSize: "0.8rem",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "0.5rem",
          }}
        >
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "0.6rem 1rem",
              borderRadius: "0.5rem",
              border: "none",
              background: loading ? "#4b5563" : "#ef4444",
              color: "#f9fafb",
              fontWeight: 600,
              fontSize: "0.8rem",
              cursor: loading ? "default" : "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {loading ? "Carregando..." : "Aplicar filtros"}
          </button>
        </div>
      </form>

      {/* Erro */}
      {errorMsg && (
        <div
          style={{
            padding: "0.75rem",
            borderRadius: "0.75rem",
            background: "#7f1d1d",
            color: "#fecaca",
            fontSize: "0.85rem",
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Tabela */}
      <div
        style={{
          borderRadius: "0.75rem",
          background: "#020617",
          border: "1px solid #1f2937",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "0.75rem 1rem",
            borderBottom: "1px solid #111827",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <div>
            <h2 style={{ fontSize: "0.95rem", marginBottom: "0.25rem" }}>
              Downloads de PDFs
            </h2>
            <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
              Exibindo até 100 registros filtrados. Depois podemos evoluir para
              paginação e exportação.
            </p>
          </div>
        </div>

        <div
          style={{
            maxHeight: "420px",
            overflow: "auto",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "0.8rem",
            }}
          >
            <thead>
              <tr
                style={{
                  background: "#020617",
                  position: "sticky",
                  top: 0,
                  zIndex: 1,
                }}
              >
                <th style={thStyle}>Data/Hora</th>
                <th style={thStyle}>Usuário</th>
                <th style={thStyle}>Tipo</th>
                <th style={thStyle}>Segmento</th>
                <th style={thStyle}>PDF</th>
                <th style={thStyle}>Artigo</th>
                <th style={thStyle}>IP</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      padding: "0.75rem 1rem",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    Nenhum download encontrado com os filtros atuais.
                  </td>
                </tr>
              )}

              {rows.map((row) => (
                <tr
                  key={row.id}
                  style={{
                    borderTop: "1px solid #111827",
                  }}
                >
                  <td style={tdStyle}>
                    {formatDate(row.downloaded_at || row.created_at)}
                  </td>
                  <td style={tdStyle}>{row.user_email || "visitante"}</td>
                  <td style={tdStyle}>{row.tipo_usuario}</td>
                  <td style={tdStyle}>{row.segmento || "Sem segmento"}</td>
                  <td style={tdStyle}>{row.pdf_nome || row.pdf_name || "-"}</td>
                  <td style={tdStyle}>{row.artigo_titulo || "-"}</td>
                  <td style={tdStyle}>{row.ip || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const thStyle = {
  padding: "0.6rem 0.75rem",
  textAlign: "left",
  fontWeight: 500,
  borderBottom: "1px solid #111827",
  color: "#9ca3af",
  whiteSpace: "nowrap",
  position: "sticky",
  top: 0,
  background: "#020617",
};

const tdStyle = {
  padding: "0.55rem 0.75rem",
  color: "#e5e7eb",
  verticalAlign: "top",
};
