// frontend/src/components/AdminUsersTab.jsx
import React, { useEffect, useState } from "react";
import {
  listUsers,
  blockUser,
  unblockUser,
  updateUserRole,
} from "../services/usersService"; // 👈 caminho ajustado

export function AdminUsersTab() {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [blocked, setBlocked] = useState("");
  const [error, setError] = useState("");
  const [refreshToken, setRefreshToken] = useState(0);

  const [limit] = useState(50);
  const [offset] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchUsers() {
      try {
        setLoading(true);
        setError("");

        const data = await listUsers({
          q,
          role: role || undefined,
          is_blocked:
            blocked === ""
              ? undefined
              : blocked === "1"
              ? true
              : blocked === "0"
              ? false
              : undefined,
          limit,
          offset,
        });

        if (!ignore) {
          setUsers(data.data || []);
        }
      } catch (err) {
        if (!ignore) {
          console.error("[AdminUsersTab] Erro ao listar usuários:", err);
          setError("Erro ao carregar usuários.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchUsers();

    return () => {
      ignore = true;
    };
  }, [q, role, blocked, limit, offset, refreshToken]);

  function forceReload() {
    setRefreshToken((x) => x + 1);
  }

  async function handleBlock(userId) {
    try {
      setError("");
      await blockUser(userId);
      forceReload();
    } catch (err) {
      console.error("Erro ao bloquear usuário:", err);
      setError("Erro ao bloquear usuário.");
    }
  }

  async function handleUnblock(userId) {
    try {
      setError("");
      await unblockUser(userId);
      forceReload();
    } catch (err) {
      console.error("Erro ao desbloquear usuário:", err);
      setError("Erro ao desbloquear usuário.");
    }
  }

  async function handleToggleRole(user) {
    const newRole = user.role === "admin" ? "member" : "admin";

    if (
      !window.confirm(
        `Tem certeza que deseja mudar o usuário ${user.email} para ${newRole}?`
      )
    ) {
      return;
    }

    try {
      setError("");
      await updateUserRole(user.id, newRole);
      forceReload();
    } catch (err) {
      console.error("Erro ao atualizar role:", err);
      setError("Erro ao atualizar permissão do usuário.");
    }
  }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Usuários</h2>
        <p className="admin-card-subtitle">
          Gestão de membros, admins e bloqueios.
        </p>
      </div>

      <div className="admin-filters-row">
        <input
          type="text"
          placeholder="Buscar por nome ou e-mail..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="admin-input"
        />

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="admin-select"
        >
          <option value="">Todos os perfis</option>
          <option value="admin">Admins</option>
          <option value="member">Membros</option>
        </select>

        <select
          value={blocked}
          onChange={(e) => setBlocked(e.target.value)}
          className="admin-select"
        >
          <option value="">Todos</option>
          <option value="0">Ativos</option>
          <option value="1">Bloqueados</option>
        </select>

        <button
          type="button"
          onClick={forceReload}
          className="admin-button-secondary"
        >
          Atualizar
        </button>
      </div>

      {error && <div className="admin-alert-error">{error}</div>}

      <div className="admin-table-wrapper">
        {loading ? (
          <div className="admin-loading">Carregando usuários...</div>
        ) : users.length === 0 ? (
          <div className="admin-empty">
            Nenhum usuário encontrado com os filtros atuais.
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Perfil</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name || "-"}</td>
                  <td>{u.email}</td>
                  <td>
                    {u.role === "admin" ? (
                      <span className="tag tag-admin">admin</span>
                    ) : (
                      <span className="tag tag-member">member</span>
                    )}
                  </td>
                  <td>
                    {u.is_blocked ? (
                      <span className="tag tag-blocked">bloqueado</span>
                    ) : (
                      <span className="tag tag-ok">ativo</span>
                    )}
                  </td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <button
                      type="button"
                      onClick={() => handleToggleRole(u)}
                      className="admin-button-ghost"
                    >
                      Tornar {u.role === "admin" ? "member" : "admin"}
                    </button>
                    {u.is_blocked ? (
                      <button
                        type="button"
                        onClick={() => handleUnblock(u.id)}
                        className="admin-button-primary"
                        style={{ marginLeft: "0.5rem" }}
                      >
                        Desbloquear
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBlock(u.id)}
                        className="admin-button-danger"
                        style={{ marginLeft: "0.5rem" }}
                      >
                        Bloquear
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
