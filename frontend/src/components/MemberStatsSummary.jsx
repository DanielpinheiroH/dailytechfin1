// frontend/src/components/MemberStatsSummary.jsx
import React, { useEffect, useState } from "react";
import { getMyStats } from "../services/memberService";

export function MemberStatsSummary() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadStats() {
      try {
        setLoading(true);
        setError("");
        const data = await getMyStats();
        if (!ignore) setStats(data);
      } catch (err) {
        console.error("[MemberStatsSummary] Erro ao carregar stats:", err);
        if (!ignore) {
          setError(
            "Erro ao carregar o resumo da sua conta. Tente novamente."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadStats();
    return () => {
      ignore = true;
    };
  }, []);

  // Fallbacks defensivos (caso o backend mude algum nome)
  const totalDownloads =
    stats?.total_downloads ??
    stats?.downloads_total ??
    stats?.total ??
    0;

  const uniquePdfs =
    stats?.total_pdfs ??
    stats?.pdfs_unicos ??
    stats?.unique_pdfs ??
    0;

  const last30 =
    stats?.last_30_days ??
    stats?.downloads_last_30_days ??
    0;

  const last7 =
    stats?.last_7_days ??
    stats?.downloads_last_7_days ??
    0;

  const today =
    stats?.today ??
    stats?.downloads_today ??
    0;

  const firstDownloadAt =
    stats?.first_download_at ??
    stats?.primeiro_download ??
    null;

  const lastDownloadAt =
    stats?.last_download_at ??
    stats?.ultimo_download ??
    null;

  return (
    <div className="admin-card" style={{ marginBottom: "1.25rem" }}>
      <div className="admin-card-header">
        <h2 className="admin-card-title">Seu resumo</h2>
        <p className="admin-card-subtitle">
          Visão geral dos seus downloads na plataforma.
        </p>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {loading || !stats ? (
        <div className="admin-loading">Carregando resumo...</div>
      ) : (
        <>
          <div className="admin-grid-3" style={{ gap: "1rem" }}>
            <div className="admin-stat-card">
              <h3>Downloads totais</h3>
              <p className="admin-stat-main">{totalDownloads}</p>
              <p className="admin-stat-line">
                PDFs diferentes: <strong>{uniquePdfs}</strong>
              </p>
            </div>

            <div className="admin-stat-card">
              <h3>Últimos períodos</h3>
              <p className="admin-stat-line">
                Últimos 30 dias: <strong>{last30}</strong>
              </p>
              <p className="admin-stat-line">
                Últimos 7 dias: <strong>{last7}</strong>
              </p>
              <p className="admin-stat-line">
                Hoje: <strong>{today}</strong>
              </p>
            </div>

            <div className="admin-stat-card">
              <h3>Linha do tempo</h3>
              <p className="admin-stat-line">
                Primeiro download:{" "}
                <strong>{firstDownloadAt || "-"}</strong>
              </p>
              <p className="admin-stat-line">
                Último download:{" "}
                <strong>{lastDownloadAt || "-"}</strong>
              </p>
            </div>
          </div>

          <p className="admin-stat-caption" style={{ marginTop: "0.75rem" }}>
            Esses números consideram apenas os downloads feitos com o seu login.
          </p>
        </>
      )}
    </div>
  );
}
