// frontend/src/components/AdminMembersTab.jsx
import React, { useEffect, useState } from "react";
import {
  listUsers,
  blockUser,
  unblockUser,
  updateUserRole,
} from "../services/usersService";

export function AdminMembersTab() {
  const [users, setUsers] = useState([]);
  const [limit, setLimit] = useState(20);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [blockedFilter, setBlockedFilter] = useState("all"); // all | blocked | active

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null); // id do user em ação (block/unblock/role)

  const page = Math.floor(offset / limit);
  const totalPages = total > 0 ? Math.ceil(total / limit) : 1;

  async function loadUsers(customOffset) {
    try {
      setLoading(true);
      setError("");

      const finalOffset =
        typeof customOffset === "number" ? customOffset : offset;

      const params = {
        q: search || undefined,
        role: roleFilter || undefined,
        limit,
        offset: finalOffset,
      };

      if (blockedFilter === "blocked") {
        params.is_blocked = true;
      } else if (blockedFilter === "active") {
        params.is_blocked = false;
      }

      const res = await listUsers(params);
      // res = { limit, offset, total, data: [...] }
      setUsers(res.data || []);
      setLimit(res.limit ?? limit);
      setOffset(res.offset ?? finalOffset);
      setTotal(res.total ?? 0);
    } catch (err) {
      console.error("[AdminMembersTab] Erro ao carregar usuários:", err);
      setError("Erro ao carregar lista de usuários. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleApplyFilters() {
    // sempre volta pra primeira página quando muda filtro
    loadUsers(0);
  }

  async function handleToggleBlock(user) {
    try {
      setActionLoadingId(user.id);
      if (user.is_blocked) {
        await unblockUser(user.id);
      } else {
        await blockUser(user.id);
      }

      // atualiza localmente
      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id ? { ...u, is_blocked: !user.is_blocked } : u
        )
      );
    } catch (err) {
      console.error("[AdminMembersTab] Erro ao alterar bloqueio do usuário:", err);
      setError("Não foi possível alterar o status de bloqueio deste usuário.");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleChangeRole(user, newRole) {
    if (!newRole || newRole === user.role) return;

    try {
      setActionLoadingId(user.id);
      await updateUserRole(user.id, newRole);

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      console.error("[AdminMembersTab] Erro ao atualizar role:", err);
      setError("Não foi possível atualizar o papel desse usuário.");
    } finally {
      setActionLoadingId(null);
    }
  }

  function goToPage(newPage) {
    if (newPage < 0) return;
    const maxPage = totalPages - 1;
    if (newPage > maxPage) return;

    const newOffset = newPage * limit;
    loadUsers(newOffset);
  }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Membros / Usuários</h2>
        <p className="admin-card-subtitle">
          Gestão de usuários cadastrados na plataforma: membros, admins e status
          de bloqueio.
        </p>
      </div>

      {/* Filtros */}
      <div className="admin-filters-row">
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Buscar</label>
          <input
            type="text"
            placeholder="Nome ou e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-input"
          />
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Papel</label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="admin-input"
          >
            <option value="">Todos</option>
            <option value="member">Membro</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label className="admin-filter-label">Status</label>
          <select
            value={blockedFilter}
            onChange={(e) => setBlockedFilter(e.target.value)}
            className="admin-input"
          >
            <option value="all">Todos</option>
            <option value="active">Ativos</option>
            <option value="blocked">Bloqueados</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleApplyFilters}
          className="admin-button-primary"
        >
          Aplicar filtros
        </button>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      {/* Tabela */}
      {loading ? (
        <div className="admin-loading" style={{ marginTop: "0.75rem" }}>
          Carregando usuários...
        </div>
      ) : users.length === 0 ? (
        <div className="admin-empty" style={{ marginTop: "0.75rem" }}>
          Nenhum usuário encontrado com os filtros atuais.
        </div>
      ) : (
        <>
          <div
            className="admin-table-wrapper"
            style={{ marginTop: "0.75rem" }}
          >
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th style={{ width: "120px" }}>Papel</th>
                  <th style={{ width: "110px" }}>Status</th>
                  <th style={{ width: "140px" }}>Criado em</th>
                  <th style={{ width: "140px" }}>Último login</th>
                  <th style={{ width: "110px" }}>Downloads</th>
                  <th style={{ width: "140px" }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const nome = u.name || u.nome || "-";
                  const email = u.email || "-";
                  const role = u.role || u.papel || "member";
                  const isBlocked = !!u.is_blocked;
                  const createdAt =
                    u.created_at ||
                    u.createdAt ||
                    u.data_cadastro ||
                    "";
                  const lastLogin =
                    u.last_login_at ||
                    u.lastLoginAt ||
                    u.ultimo_login ||
                    "";
                  const downloadsCount =
                    u.total_downloads ??
                    u.downloads_count ??
                    u.qtd_downloads ??
                    0;

                  const isBusy = actionLoadingId === u.id;

                  return (
                    <tr key={u.id || email}>
                      <td>{nome}</td>
                      <td>{email}</td>
                      <td>
                        <select
                          value={role}
                          onChange={(e) =>
                            handleChangeRole(u, e.target.value)
                          }
                          className="admin-input"
                          disabled={isBusy}
                        >
                          <option value="member">Membro</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        {isBlocked ? (
                          <span style={{ color: "#f97316" }}>Bloqueado</span>
                        ) : (
                          <span style={{ color: "#22c55e" }}>Ativo</span>
                        )}
                      </td>
                      <td>{createdAt || "-"}</td>
                      <td>{lastLogin || "-"}</td>
                      <td>{downloadsCount}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleToggleBlock(u)}
                          className="admin-button-secondary"
                          disabled={isBusy}
                        >
                          {isBusy
                            ? "..."
                            : isBlocked
                            ? "Desbloquear"
                            : "Bloquear"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Paginação simples */}
          <div
            style={{
              marginTop: "0.75rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "0.85rem",
              color: "#9ca3af",
            }}
          >
            <div>
              {total} usuário(s) • Página {page + 1} de {totalPages}
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className="admin-button-secondary"
                onClick={() => goToPage(page - 1)}
                disabled={page === 0}
              >
                Anterior
              </button>
              <button
                type="button"
                className="admin-button-secondary"
                onClick={() => goToPage(page + 1)}
                disabled={page + 1 >= totalPages}
              >
                Próxima
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
