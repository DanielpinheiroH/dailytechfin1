// frontend/src/services/articlesService.js
import { api } from "./api";

/**
 * --------------------------
 *     ÁREA PÚBLICA
 * --------------------------
 */

/**
 * Lista artigos publicados (uso público).
 * GET /articles
 *
 * Backend retorna um array simples de artigos publicados.
 * Aqui embrulhamos num objeto padrão { data, total } para
 * ficar mais fácil usar em telas de listagem.
 */
export async function listPublicArticles(params = {}) {
  const { q, segment, access_rule } = params;

  const res = await api.get("/articles", {
    params: {
      // hoje o backend não usa esses filtros na rota pública,
      // mas já deixamos pronto se você quiser implementar depois.
      q: q || undefined,
      segment: segment || undefined,
      access_rule: access_rule || undefined,
    },
  });

  const rows = Array.isArray(res.data) ? res.data : [];
  return {
    data: rows,
    total: rows.length,
  };
}

/**
 * Busca detalhe público de 1 artigo.
 * GET /articles/:id
 */
export async function getPublicArticle(id) {
  const res = await api.get(`/articles/${id}`);
  return res.data;
}

/**
 * --------------------------
 *     ÁREA ADMIN
 * --------------------------
 */

/**
 * Lista artigos para o painel admin.
 * GET /articles/admin
 *
 * Backend retorna:
 *  {
 *    limit,
 *    offset,
 *    total,
 *    data: [...]
 *  }
 */
export async function listAdminArticles(params = {}) {
  const {
    q,
    segment,
    is_published, // "1" ou "0"
    limit = 50,
    offset = 0,
  } = params;

  const res = await api.get("/articles/admin", {
    params: {
      q: q || undefined,
      segment: segment || undefined,
      is_published: is_published || undefined,
      limit,
      offset,
    },
  });

  // Garantimos sempre um formato consistente
  const data = res.data || {};
  const rows = Array.isArray(data.data) ? data.data : [];
  return {
    limit: data.limit ?? limit,
    offset: data.offset ?? offset,
    total: data.total ?? rows.length,
    data: rows,
  };
}

/**
 * Busca artigo específico para edição no admin.
 * GET /articles/:id/admin
 */
export async function getAdminArticle(id) {
  const res = await api.get(`/articles/${id}/admin`);
  return res.data;
}

/**
 * Cria artigo (admin).
 * POST /articles
 *
 * payload esperado:
 *  {
 *    title,
 *    segment?,
 *    content?,
 *    is_published: boolean,
 *    access_rule: 'free' | 'signup' | 'member',
 *    pdf_ids: [1,2,3]
 *  }
 */
export async function createArticle(payload) {
  const res = await api.post("/articles", payload);
  return res.data;
}

/**
 * Atualiza artigo (admin).
 * PUT /articles/:id
 */
export async function updateArticle(id, payload) {
  const res = await api.put(`/articles/${id}`, payload);
  return res.data;
}

/**
 * Deleta artigo (admin).
 * DELETE /articles/:id
 */
export async function deleteArticle(id) {
  await api.delete(`/articles/${id}`);
}

/**
 * Lista PDFs para vínculo em artigos.
 * Usando rota admin de PDFs: GET /pdfs/admin
 */
export async function listAdminPdfs() {
  const res = await api.get("/pdfs/admin", {
    params: {
      limit: 500,
      offset: 0,
    },
  });

  const data = res.data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;
  return [];
}
