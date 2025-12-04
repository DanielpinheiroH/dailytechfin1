// src/components/AdminOverview.jsx
import React, { useEffect, useState } from "react";
import api from "../services/api";

export function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    async function fetchOverview() {
      try {
        setLoading(true);
        setErrorMsg(null);

        const { data } = await api.get("/admin/overview");
        setData(data);
      } catch (err) {
        console.error("[AdminOverview] Erro ao buscar overview:", err);
        const apiError = err?.response?.data?.error;
        setErrorMsg(apiError || "Erro ao carregar overview.");
      } finally {
        setLoading(false);
      }
    }

    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          marginTop: "1.5rem",
          fontSize: "0.9rem",
          color: "#9ca3af",
        }}
      >
        Carregando visão geral...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div
        style={{
          marginTop: "1.5rem",
          padding: "0.75rem",
          borderRadius: "0.5rem",
          background: "#7f1d1d",
          color: "#fecaca",
          fontSize: "0.85rem",
        }}
      >
        {errorMsg}
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const { users, articles, downloads, views, top_segments_downloads, top_segments_views } =
    data;

  return (
    <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Cards principais */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "1rem",
        }}
      >
        {/* Usuários */}
        <div
          style={{
            padding: "1rem",
            borderRadius: "0.75rem",
            background: "#0b1120",
            border: "1px solid #1f2937",
          }}
        >
          <h2 style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>
            Usuários
          </h2>
          <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
            Total: <strong>{users?.total ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
            Admins: <strong>{users?.admins ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
            Membros: <strong>{users?.members ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#fca5a5", marginTop: "0.25rem" }}>
            Bloqueados: <strong>{users?.blocked ?? 0}</strong>
          </p>
        </div>

        {/* Artigos */}
        <div
          style={{
            padding: "1rem",
            borderRadius: "0.75rem",
            background: "#0b1120",
            border: "1px solid #1f2937",
          }}
        >
          <h2 style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>
            Artigos
          </h2>
          <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
            Total: <strong>{articles?.total ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#bbf7d0" }}>
            Publicados: <strong>{articles?.published ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#fed7aa" }}>
            Rascunhos / não publicados:{" "}
            <strong>{articles?.unpublished ?? 0}</strong>
          </p>
        </div>

        {/* Downloads */}
        <div
          style={{
            padding: "1rem",
            borderRadius: "0.75rem",
            background: "#0b1120",
            border: "1px solid #1f2937",
          }}
        >
          <h2 style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>
            Downloads de PDFs
          </h2>
          <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
            Total: <strong>{downloads?.total_all_time ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#93c5fd" }}>
            Últimos 30 dias: <strong>{downloads?.last_30_days ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#a5b4fc" }}>
            Últimos 7 dias: <strong>{downloads?.last_7_days ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#facc15" }}>
            Hoje: <strong>{downloads?.today ?? 0}</strong>
          </p>
        </div>

        {/* Views */}
        <div
          style={{
            padding: "1rem",
            borderRadius: "0.75rem",
            background: "#0b1120",
            border: "1px solid #1f2937",
          }}
        >
          <h2 style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>
            Visualizações de Artigos
          </h2>
          <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
            Total: <strong>{views?.total_all_time ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#93c5fd" }}>
            Últimos 30 dias: <strong>{views?.last_30_days ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#a5b4fc" }}>
            Últimos 7 dias: <strong>{views?.last_7_days ?? 0}</strong>
          </p>
          <p style={{ fontSize: "0.8rem", color: "#facc15" }}>
            Hoje: <strong>{views?.today ?? 0}</strong>
          </p>
        </div>
      </div>

      {/* Top segmentos */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1rem",
        }}
      >
        <div
          style={{
            padding: "1rem",
            borderRadius: "0.75rem",
            background: "#020617",
            border: "1px solid #1f2937",
          }}
        >
          <h2 style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>
            Top segmentos (downloads)
          </h2>
          {(!top_segments_downloads || top_segments_downloads.length === 0) && (
            <p style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Ainda não há dados de download por segmento.
            </p>
          )}
          {top_segments_downloads?.length > 0 && (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                fontSize: "0.8rem",
                color: "#9ca3af",
              }}
            >
              {top_segments_downloads.map((item, idx) => (
                <li
                  key={`${item.segment}-${idx}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "0.35rem 0",
                    borderBottom: "1px solid #111827",
                  }}
                >
                  <span>{item.segment || "Sem segmento"}</span>
                  <span style={{ color: "#e5e7eb" }}>
                    {item.total} downloads
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div
          style={{
            padding: "1rem",
            borderRadius: "0.75rem",
            background: "#020617",
            border: "1px solid #1f2937",
          }}
        >
          <h2 style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>
            Top segmentos (views)
          </h2>
          {(!top_segments_views || top_segments_views.length === 0) && (
            <p style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Ainda não há dados de visualização por segmento.
            </p>
          )}
          {top_segments_views?.length > 0 && (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                fontSize: "0.8rem",
                color: "#9ca3af",
              }}
            >
              {top_segments_views.map((item, idx) => (
                <li
                  key={`${item.segment}-${idx}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "0.35rem 0",
                    borderBottom: "1px solid #111827",
                  }}
                >
                  <span>{item.segment || "Sem segmento"}</span>
                  <span style={{ color: "#e5e7eb" }}>
                    {item.total} views
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
