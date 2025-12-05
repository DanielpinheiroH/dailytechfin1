// frontend/src/services/usersService.js
import { api } from "./api"; // usa a mesma instância que você já criou

// Lista usuários com filtros e paginação
export async function listUsers(params = {}) {
  const {
    q,
    role,
    is_blocked,
    limit = 50,
    offset = 0,
  } = params;

  const res = await api.get("/users", {
    params: {
      q: q || undefined,
      role: role || undefined,
      is_blocked:
        is_blocked === true
          ? "true"
          : is_blocked === false
          ? "false"
          : undefined,
      limit,
      offset,
    },
  });

  return res.data; // { limit, offset, total, data: [...] }
}

// Busca detalhe de um usuário específico
export async function getUser(id) {
  const res = await api.get(`/users/${id}`);
  return res.data;
}

// Bloqueia usuário
export async function blockUser(id) {
  const res = await api.patch(`/users/${id}/block`);
  return res.data; // { id, is_blocked: true }
}

// Desbloqueia usuário
export async function unblockUser(id) {
  const res = await api.patch(`/users/${id}/unblock`);
  return res.data; // { id, is_blocked: false }
}

// Atualiza role (admin | member)
export async function updateUserRole(id, role) {
  const res = await api.patch(`/users/${id}/role`, { role });
  return res.data; // { id, role }
}
