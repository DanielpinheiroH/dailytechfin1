// frontend/src/services/pdfsService.js
import { api } from "./api";

/**
 * Lista PDFs cadastrados (modo admin).
 *
 * Endpoint sugerido: GET /admin/pdfs
 * Aceita filtros via query string, por exemplo:
 *  - q: busca por nome/título
 *  - segmento
 *  - publicado: true/false
 *  - limit, offset
 *
 * A função é "defensiva": ela tenta se adaptar a vários formatos de resposta:
 *  - array direto: [ ... ]
 *  - objeto com { data: [...], total: number }
 *  - objeto com { items: [...], total: number }
 */
export async function listPdfs(params = {}) {
  const { data } = await api.get("/admin/pdfs", { params });

  // Caso o backend já devolva um array puro:
  if (Array.isArray(data)) {
    return {
      items: data,
      data: data,
      total: data.length,
    };
  }

  // Tenta unificar possíveis formatos
  const items =
    data?.items ||
    data?.data ||
    data?.results ||
    [];

  const total =
    data?.total ??
    data?.count ??
    items.length;

  return {
    ...data,
    items,
    data: items,
    total,
  };
}
