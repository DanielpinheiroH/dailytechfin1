// frontend/src/components/AdminOverviewTab.jsx
import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export function AdminOverviewTab() {
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchOverview() {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get("/admin/overview");
        if (!ignore) setOverview(data);
      } catch (err) {
        console.error("[AdminOverviewTab] Erro ao buscar overview:", err);
        if (!ignore) setError("Erro ao carregar visão geral.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchOverview();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Visão geral</h2>
        <p className="admin-card-subtitle">
          Resumo de usuários, artigos, downloads e views.
        </p>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {loading || !overview ? (
        <div className="admin-loading">Carregando métricas...</div>
      ) : (
        <div className="admin-grid-2">
          {/* Usuários */}
          <div className="admin-stat-card">
            <h3>Usuários</h3>
            <p className="admin-stat-main">{overview.users?.total ?? 0}</p>
            <p className="admin-stat-line">
              Admins: <strong>{overview.users?.admins ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Membros: <strong>{overview.users?.members ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Bloqueados: <strong>{overview.users?.blocked ?? 0}</strong>
            </p>
          </div>

          {/* Artigos */}
          <div className="admin-stat-card">
            <h3>Artigos</h3>
            <p className="admin-stat-main">{overview.articles?.total ?? 0}</p>
            <p className="admin-stat-line">
              Publicados:{" "}
              <strong>{overview.articles?.published ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Rascunhos:{" "}
              <strong>{overview.articles?.unpublished ?? 0}</strong>
            </p>
          </div>

          {/* Downloads */}
          <div className="admin-stat-card">
            <h3>Downloads</h3>
            <p className="admin-stat-main">
              {overview.downloads?.total_all_time ?? 0}
            </p>
            <p className="admin-stat-line">
              Últimos 30 dias:{" "}
              <strong>{overview.downloads?.last_30_days ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Últimos 7 dias:{" "}
              <strong>{overview.downloads?.last_7_days ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Hoje: <strong>{overview.downloads?.today ?? 0}</strong>
            </p>
          </div>

          {/* Views */}
          <div className="admin-stat-card">
            <h3>Views de artigos</h3>
            <p className="admin-stat-main">
              {overview.views?.total_all_time ?? 0}
            </p>
            <p className="admin-stat-line">
              Últimos 30 dias:{" "}
              <strong>{overview.views?.last_30_days ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Últimos 7 dias:{" "}
              <strong>{overview.views?.last_7_days ?? 0}</strong>
            </p>
            <p className="admin-stat-line">
              Hoje: <strong>{overview.views?.today ?? 0}</strong>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
