// frontend/src/services/memberService.js
import { api } from "./api";

// -------------------------------------------------------------------
// Histórico de downloads do membro logado
// GET /member/downloads?start=YYYY-MM-DD&end=YYYY-MM-DD (opcional)
// -------------------------------------------------------------------
export async function getMyDownloads(params = {}) {
  const { data } = await api.get("/member/downloads", { params });

  // se o backend devolver { data: [...] } ou um array direto, tratamos os dois casos
  if (Array.isArray(data)) {
    return data;
  }
  if (data && Array.isArray(data.data)) {
    return data.data;
  }
  return [];
}

// -------------------------------------------------------------------
// Resumo/estatísticas pessoais do membro logado
// GET /member/stats
// -------------------------------------------------------------------
export async function getMyStats() {
  const { data } = await api.get("/member/stats");

  // se vier vazio, devolve objeto padrão
  if (!data || typeof data !== "object") {
    return {
      total_downloads: 0,
      total_pdfs: 0,
      last_30_days: 0,
      last_7_days: 0,
      today: 0,
      first_download_at: null,
      last_download_at: null,
    };
  }

  return data;
}

// -------------------------------------------------------------------
// Biblioteca de PDFs disponíveis para o membro
// GET /member/pdfs?search=&segmento=&categoria=  (exemplo de filtros)
// Ajuste a rota/params se o backend estiver diferente.
// -------------------------------------------------------------------
export async function getMyPdfs(params = {}) {
  const { data } = await api.get("/member/pdfs", { params });

  if (Array.isArray(data)) {
    return data;
  }
  if (data && Array.isArray(data.data)) {
    return data.data;
  }
  return [];
}

// -------------------------------------------------------------------
// Perfil do membro (dados básicos)
// GET /auth/me   (ajuste se sua rota for /me, /member/me etc.)
// -------------------------------------------------------------------
export async function getMyProfile() {
  const { data } = await api.get("/auth/me");

  // sua API atual já retorna { user: {...} } no /auth/me
  if (data && data.user) {
    return data.user;
  }
  return data;
}

// -------------------------------------------------------------------
// Atualizar perfil do membro
// PATCH /member/profile   (ajuste se a rota for diferente)
// payload: { name?: string, ... }
// -------------------------------------------------------------------
export async function updateMyProfile(payload) {
  const { data } = await api.patch("/member/profile", payload);
  return data;
}

// -------------------------------------------------------------------
// Alterar senha do membro
// POST /member/change-password   (ajuste rota se necessário)
// payload: { current_password, new_password }
// -------------------------------------------------------------------
export async function changeMyPassword(payload) {
  const { data } = await api.post("/member/change-password", payload);
  return data;
}
