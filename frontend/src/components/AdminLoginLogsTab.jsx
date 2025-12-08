// frontend/src/components/AdminLoginLogsTab.jsx
import React, { useEffect, useState } from "react";
import { listLoginLogs } from "../services/loginLogsService";

function formatDate(dateString) {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleString("pt-BR");
}

export function AdminLoginLogsTab() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [email, setEmail] = useState("");
  const [successFilter, setSuccessFilter] = useState("all"); // all | success | failed

  async function loadLogs() {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (start) params.start = start;
      if (end) params.end = end;
      if (email) params.email = email;

      if (successFilter === "success") {
        params.success = true;
      } else if (successFilter === "failed") {
        params.success = false;
      }

      const rows = await listLoginLogs(params);
      setLogs(rows || []);
    } catch (err) {
      console.error("[AdminLoginLogsTab] Erro ao carregar logs:", err);
      setError("Erro ao carregar logs de login. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = logs.length;
  const totalSuccess = logs.filter((l) => {
    const ok =
      l.success ??
      l.ok ??
      (typeof l.status === "boolean" ? l.status : l.status === "success");
    return !!ok;
  }).length;
  const totalFailed = total - totalSuccess;

  // ordenar por data desc no front (só pra garantir)
  const sortedLogs = [...logs].sort((a, b) => {
    const da = new Date(
      a.created_at || a.timestamp || a.login_at || a.data_hora || 0
    ).getTime();
    const db = new Date(
      b.created_at || b.timestamp || b.login_at || b.data_hora || 0
    ).getTime();
    return db - da;
  });

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Logs de login</h2>
        <p className="admin-card-subtitle">
          Acompanhe quem está tentando acessar a plataforma e se o login foi
          bem-sucedido ou não.
        </p>
      </div>

      {/* Resumo rápido */}
      <div className="admin-grid-3" style={{ marginBottom: "1rem", gap: "1rem" }}>
        <div className="admin-stat-card">
          <h3>Logins registrados</h3>
          <p className="admin-stat-main">{total}</p>
          <p className="admin-stat-line">
            Sucesso: <strong>{totalSuccess}</strong>
          </p>
          <p className="admin-stat-line">
            Falhas: <strong>{totalFailed}</strong>
          </p>
        </div>

        <div className="admin-stat-card">
          <h3>Dica de segurança</h3>
          <p className="admin-stat-line">
            Use o filtro de e-mail e de sucesso/falha para investigar tentativas
            suspeitas ou erros de senha recorrentes.
          </p>
        </div>

        <div className="admin-stat-card">
          <h3>Filtro rápido</h3>
          <p className="admin-stat-line">
            Combine período + e-mail para ver o comportamento de um usuário
            específico.
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="admin-filters-row" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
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

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.25rem",
            minWidth: "200px",
          }}
        >
          <label className="admin-filter-label">E-mail</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="usuario@exemplo.com"
            className="admin-input"
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.25rem",
          }}
        >
          <label className="admin-filter-label">Resultado</label>
          <select
            value={successFilter}
            onChange={(e) => setSuccessFilter(e.target.value)}
            className="admin-input"
          >
            <option value="all">Todos</option>
            <option value="success">Somente sucessos</option>
            <option value="failed">Somente falhas</option>
          </select>
        </div>

        <button
          type="button"
          onClick={loadLogs}
          className="admin-button-primary"
        >
          Aplicar filtro
        </button>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {/* Tabela */}
      {loading ? (
        <div className="admin-loading" style={{ marginTop: "0.75rem" }}>
          Carregando logs...
        </div>
      ) : sortedLogs.length === 0 ? (
        <div className="admin-empty" style={{ marginTop: "0.75rem" }}>
          Nenhum registro encontrado para os filtros selecionados.
        </div>
      ) : (
        <div className="admin-table-wrapper" style={{ marginTop: "0.75rem" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Data / hora</th>
                <th>E-mail</th>
                <th>IP</th>
                <th>User agent</th>
                <th>Resultado</th>
                <th>Detalhe</th>
              </tr>
            </thead>
            <tbody>
              {sortedLogs.map((log) => {
                const dateVal =
                  log.created_at ||
                  log.timestamp ||
                  log.login_at ||
                  log.data_hora ||
                  log.data ||
                  "";
                const emailVal = log.email || log.user_email || "-";
                const ipVal = log.ip_address || log.ip || "-";
                const uaVal = log.user_agent || log.ua || "-";
                const ok =
                  log.success ??
                  log.ok ??
                  (typeof log.status === "boolean"
                    ? log.status
                    : log.status === "success");
                const messageVal =
                  log.message ||
                  log.reason ||
                  log.error ||
                  (ok ? "Login bem-sucedido" : "Falha no login");

                return (
                  <tr key={log.id || `${emailVal}-${dateVal}-${ipVal}`}>
                    <td>{formatDate(dateVal)}</td>
                    <td>{emailVal}</td>
                    <td>{ipVal}</td>
                    <td
                      title={uaVal}
                      style={{ maxWidth: "220px", whiteSpace: "nowrap" }}
                    >
                      {uaVal.length > 40 ? uaVal.slice(0, 38) + "..." : uaVal}
                    </td>
                    <td>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem",
                          fontSize: "0.8rem",
                          padding: "0.15rem 0.5rem",
                          borderRadius: "999px",
                          border: ok
                            ? "1px solid rgba(34,197,94,0.6)"
                            : "1px solid rgba(248,113,113,0.6)",
                          background: ok
                            ? "rgba(22,163,74,0.1)"
                            : "rgba(185,28,28,0.1)",
                          color: ok ? "#bbf7d0" : "#fecaca",
                        }}
                      >
                        <span
                          style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "999px",
                            background: ok ? "#22c55e" : "#ef4444",
                          }}
                        />
                        {ok ? "Sucesso" : "Falha"}
                      </span>
                    </td>
                    <td
                      title={messageVal}
                      style={{ maxWidth: "220px", whiteSpace: "nowrap" }}
                    >
                      {messageVal.length > 40
                        ? messageVal.slice(0, 38) + "..."
                        : messageVal}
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
