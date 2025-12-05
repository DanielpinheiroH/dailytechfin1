// frontend/src/services/metricsService.js
import { api } from "./api";

/**
 * Métricas de Downloads - resumo
 * GET /metrics/downloads/summary
 * Query: { start?: string, end?: string }
 */
export async function getDownloadsSummary(params = {}) {
  const { data } = await api.get("/metrics/downloads/summary", {
    params,
  });
  return data;
}

/**
 * Métricas de Views - resumo
 * GET /metrics/views/summary
 * Query: { start?: string, end?: string }
 */
export async function getViewsSummary(params = {}) {
  const { data } = await api.get("/metrics/views/summary", {
    params,
  });
  return data;
}

/**
 * Métricas de Logins - resumo
 * GET /metrics/logins/summary
 * Query: { start?: string, end?: string }
 */
export async function getLoginsSummary(params = {}) {
  const { data } = await api.get("/metrics/logins/summary", {
    params,
  });
  return data;
}
