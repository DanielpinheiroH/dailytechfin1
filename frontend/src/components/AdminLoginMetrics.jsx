// src/components/AdminLoginsMetrics.jsx
import React, { useEffect, useState } from "react";
import api from "../services/api";

export function AdminLoginsMetrics() {
  const [start, setStart] = useState(""); // YYYY-MM-DD
  const [end, setEnd] = useState("");
  const [successFilter, setSuccessFilter] = useState("all"); // all | success | failed
  const [emailFilter, setEmailFilter] = useState("");

  const [summary, setSummary] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // paginação simples (se depois quiser, a gente incrementa)
  const [limit] = useState(100);
  const [offset] = useState(0);

  useEffect(() => {
    // carrega ao entrar na aba com filtros em branco
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchData(e) {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      // 1) summary
      const paramsSummary = {};
      if (start) paramsSummary.start = start;
      if (end) paramsSummary.end = end;

      const [summaryRes, logsRes] = await Promise.all([
        api.get("/metrics/logins/summary", { params: paramsSummary }),
        api.get("/metrics/logins", {
          params: buildLogsParams({
            start,
            end,
            successFilter,
            emailFilter,
            limit,
            offset,
          }),
        }),
      ]);

      setSummary(summaryRes.data);
      setLogs(logsRes.data?.data || []);
    } catch (err) {
      console.error("[AdminLoginsMetrics] erro ao carregar dados:", err);
      const apiError = err?.response?.data?.error;
      setErrorMsg(apiError || "Erro ao carregar métricas de login.");
    } finally {
      setLoading(false);
    }
  }

  const totalAttempts = summary?.total_attempts ?? 0;
  const totalSuccess = summary?.total_success ?? 0;
  const totalFailed = summary?.total_failed ?? 0;
  const uniqueUsers = summary?.usuarios_unicos_sucesso ?? 0;

  return (
    <div style={{ marginTop: "0.5rem" }}>
      <h2
        style={{
          fontSize: "1rem",
          fontWeight: 600,
          marginBottom: "0.75rem",
        }}
      >
        Métricas de Login
      </h2>

      {/* Filtros */}
      <form
        onSubmit={fetchData}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "0.75rem",
          marginBottom: "1rem",
          alignItems: "end",
        }}
      >
        <div style={{ display: "grid", gap: "0.25rem" }}>
          <label style={{ fontSize: "0.8rem" }}>Início (data)</label>
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ display: "grid", gap: "0.25rem" }}>
          <label style={{ fontSize: "0.8rem" }}>Fim (data)</label>
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ display: "grid", gap: "0.25rem" }}>
          <label style={{ fontSize: "0.8rem" }}>Resultado</label>
          <select
            value={successFilter}
            onChange={(e) => setSuccessFilter(e.target.value)}
            style={inputStyle}
          >
            <option value="all">Todos</option>
            <option value="success">Sucesso</option>
            <option value="failed">Falha</option>
          </select>
        </div>

        <div style={{ display: "grid", gap: "0.25rem" }}>
          <label style={{ fontSize: "0.8rem" }}>E-mail digitado</label>
          <input
            type="text"
            placeholder="parte do e-mail..."
            value={emailFilter}
            onChange={(e) => setEmailFilter(e.target.value)}
            style={inputStyle}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "0.7rem 1rem",
            borderRadius: "0.375rem",
            border: "none",
            background: loading ? "#4b5563" : "#ef4444",
            color: "#f9fafb",
            fontWeight: 600,
            cursor: loading ? "default" : "pointer",
            height: "2.6rem",
          }}
        >
          {loading ? "Atualizando..." : "Aplicar filtros"}
        </button>
      </form>

      {errorMsg && (
        <div
          style={{
            background: "#7f1d1d",
            color: "#fecaca",
            padding: "0.75rem",
            borderRadius: "0.5rem",
            marginBottom: "1rem",
            fontSize: "0.85rem",
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Cards de resumo */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "0.75rem",
          marginBottom: "1rem",
        }}
      >
        <SummaryCard
          label="Tentativas totais"
          value={totalAttempts}
          color="#e5e7eb"
        />
        <SummaryCard
          label="Logins com sucesso"
          value={totalSuccess}
          color="#22c55e"
        />
        <SummaryCard
          label="Falhas de login"
          value={totalFailed}
          color="#f97316"
        />
        <SummaryCard
          label="Usuários únicos (sucesso)"
          value={uniqueUsers}
          color="#38bdf8"
        />
      </div>

      {/* Tabela */}
      <div
        style={{
          marginTop: "0.5rem",
          borderRadius: "0.75rem",
          border: "1px solid #1f2937",
          background: "#020617",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "0.75rem 0.9rem",
            borderBottom: "1px solid #111827",
            fontSize: "0.85rem",
            color: "#9ca3af",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>Últimas tentativas de login</span>
          <span style={{ fontSize: "0.8rem" }}>
            {logs.length} linha(s) listadas
          </span>
        </div>

        <div
          style={{
            width: "100%",
            overflowX: "auto",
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
                  borderBottom: "1px solid #111827",
                }}
              >
                <Th>Data/Hora</Th>
                <Th>Usuário (ID)</Th>
                <Th>E-mail usuário</Th>
                <Th>E-mail digitado</Th>
                <Th>Sucesso</Th>
                <Th>IP</Th>
                <Th>User Agent</Th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      padding: "0.75rem 0.9rem",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    Nenhum registro encontrado com os filtros atuais.
                  </td>
                </tr>
              )}

              {logs.map((row) => (
                <tr
                  key={row.id}
                  style={{
                    borderBottom: "1px solid #111827",
                  }}
                >
                  <Td>{row.created_at}</Td>
                  <Td>{row.user_id || "-"}</Td>
                  <Td>{row.user_email || "-"}</Td>
                  <Td>{row.email_input || "-"}</Td>
                  <Td>
                    <span
                      style={{
                        display: "inline-flex",
                        padding: "0.1rem 0.4rem",
                        borderRadius: "999px",
                        fontSize: "0.7rem",
                        background: row.success ? "#064e3b" : "#7f1d1d",
                        color: row.success ? "#bbf7d0" : "#fecaca",
                      }}
                    >
                      {row.success ? "Sucesso" : "Falha"}
                    </span>
                  </Td>
                  <Td>{row.ip || "-"}</Td>
                  <Td
                    style={{
                      maxWidth: 260,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                    title={row.user_agent || ""}
                  >
                    {row.user_agent || "-"}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function buildLogsParams({
  start,
  end,
  successFilter,
  emailFilter,
  limit,
  offset,
}) {
  const params = { limit, offset };
  if (start) params.start = start;
  if (end) params.end = end;

  if (successFilter === "success") {
    params.success = "true";
  } else if (successFilter === "failed") {
    params.success = "false";
  }

  if (emailFilter && emailFilter.trim() !== "") {
    params.email = emailFilter.trim();
  }

  return params;
}

const inputStyle = {
  padding: "0.5rem 0.6rem",
  borderRadius: "0.375rem",
  border: "1px solid #374151",
  background: "#020617",
  color: "#e5e7eb",
  fontSize: "0.8rem",
};

function SummaryCard({ label, value, color }) {
  return (
    <div
      style={{
        padding: "0.75rem 0.9rem",
        borderRadius: "0.75rem",
        background: "#020617",
        border: "1px solid #1f2937",
      }}
    >
      <div style={{ fontSize: "0.75rem", color: "#9ca3af" }}>{label}</div>
      <div
        style={{
          marginTop: "0.25rem",
          fontSize: "1.1rem",
          fontWeight: 600,
          color: color || "#e5e7eb",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function Th({ children }) {
  return (
    <th
      style={{
        textAlign: "left",
        padding: "0.55rem 0.9rem",
        fontWeight: 500,
        color: "#9ca3af",
        fontSize: "0.75rem",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </th>
  );
}

function Td({ children, style }) {
  return (
    <td
      style={{
        padding: "0.55rem 0.9rem",
        color: "#e5e7eb",
        verticalAlign: "top",
        ...style,
      }}
    >
      {children}
    </td>
  );
}
