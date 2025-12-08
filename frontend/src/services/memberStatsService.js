// frontend/src/services/memberStatsService.js
import { api } from "./api";

/**
 * Busca estatísticas agregadas do próprio membro.
 * GET /member/stats
 *
 * Ajuste a rota se no backend estiver com outro path.
 */
export async function getMyStats() {
  const { data } = await api.get("/member/stats");

  // Devolve sempre um objeto simples
  if (data && typeof data === "object") {
    return data;
  }
  return {};
}
