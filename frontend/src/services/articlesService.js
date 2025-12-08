// frontend/src/services/articlesService.js
import { api } from "./api";

// Lista artigos com filtros e paginação
export async function listArticles(params = {}) {
  const {
    q,
    segment,
    status,
    access_rule,
    limit = 50,
    offset = 0,
  } = params;

  const res = await api.get("/articles", {
    params: {
      q: q || undefined,
      segment: segment || undefined,
      status: status || undefined,
      access_rule: access_rule || undefined,
      limit,
      offset,
    },
  });

  return res.data; // esperado: { limit, offset, total, data: [...] }
}

// Busca detalhe de um artigo
export async function getArticle(id) {
  const res = await api.get(`/articles/${id}`);
  return res.data;
}

// Cria artigo
export async function createArticle(payload) {
  // payload: { title, slug?, segment?, status?, access_rule, ... }
  const res = await api.post("/articles", payload);
  return res.data;
}

// Atualiza artigo
export async function updateArticle(id, payload) {
  const res = await api.put(`/articles/${id}`, payload);
  return res.data;
}

// Remove artigo
export async function deleteArticle(id) {
  const res = await api.delete(`/articles/${id}`);
  return res.data;
}

/**
 * Vincula PDFs a um artigo.
 * A ideia é mandar uma lista de ids de PDFs pro backend.
 * Você pode implementar no back algo como:
 *   POST /articles/:id/pdfs { pdf_ids: [1,2,3] }
 */
export async function attachPdfsToArticle(articleId, pdfIds) {
  const res = await api.post(`/articles/${articleId}/pdfs`, {
    pdf_ids: pdfIds,
  });
  return res.data;
}
