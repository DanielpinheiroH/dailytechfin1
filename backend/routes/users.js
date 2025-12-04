// backend/routes/users.js
const express = require("express");
const { db } = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

/**
 * GET /users
 * Lista usuários com filtros e paginação
 *
 * Query params:
 *  - q: busca por nome ou e-mail (LIKE)
 *  - role: 'admin' | 'member'
 *  - is_blocked: 'true' | 'false' | '1' | '0'
 *  - limit (default 50)
 *  - offset (default 0)
 */
router.get("/", authRequired, adminOnly, (req, res) => {
  const { q, role, is_blocked, limit: limitStr, offset: offsetStr } =
    req.query || {};

  const limit = parseInt(limitStr, 10) || 50;
  const offset = parseInt(offsetStr, 10) || 0;

  let sql = `
    SELECT
      id,
      name,
      email,
      role,
      is_blocked
    FROM users
    WHERE 1=1
  `;
  const params = [];

  if (role && (role === "admin" || role === "member")) {
    sql += " AND role = ?";
    params.push(role);
  }

  if (typeof is_blocked === "string") {
    const norm = is_blocked.toLowerCase();
    if (["true", "1"].includes(norm)) {
      sql += " AND is_blocked = 1";
    } else if (["false", "0"].includes(norm)) {
      sql += " AND is_blocked = 0";
    }
  }

  if (q && String(q).trim() !== "") {
    const like = `%${q.trim()}%`;
    sql += " AND (email LIKE ? OR name LIKE ?)";
    params.push(like, like);
  }

  sql += `
    ORDER BY id DESC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("[users] Erro ao listar usuários:", err.message);
      return res.status(500).json({ error: "Erro ao listar usuários." });
    }

    return res.json({
      limit,
      offset,
      total: rows.length,
      data: rows,
    });
  });
});

/**
 * GET /users/:id
 * Detalhe de um usuário
 */
router.get("/:id", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;

  db.get(
    "SELECT id, name, email, role, is_blocked FROM users WHERE id = ?",
    [id],
    (err, user) => {
      if (err) {
        console.error("[users] Erro ao buscar usuário:", err.message);
        return res.status(500).json({ error: "Erro ao buscar usuário." });
      }
      if (!user) {
        return res.status(404).json({ error: "Usuário não encontrado." });
      }

      return res.json(user);
    }
  );
});

/**
 * PATCH /users/:id/block
 * Bloqueia usuário (is_blocked = 1)
 * Não permite bloquear a si mesmo.
 */
router.patch("/:id/block", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;
  const currentUserId = req.user?.id;

  if (Number(id) === Number(currentUserId)) {
    return res.status(400).json({
      error: "Você não pode bloquear a si mesmo.",
    });
  }

  const sql = `
    UPDATE users
    SET is_blocked = 1
    WHERE id = ?
  `;

  db.run(sql, [id], function (err) {
    if (err) {
      console.error("[users] Erro ao bloquear usuário:", err.message);
      return res.status(500).json({ error: "Erro ao bloquear usuário." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    return res.json({ id: Number(id), is_blocked: true });
  });
});

/**
 * PATCH /users/:id/unblock
 * Desbloqueia usuário (is_blocked = 0)
 */
router.patch("/:id/unblock", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;

  const sql = `
    UPDATE users
    SET is_blocked = 0
    WHERE id = ?
  `;

  db.run(sql, [id], function (err) {
    if (err) {
      console.error("[users] Erro ao desbloquear usuário:", err.message);
      return res.status(500).json({ error: "Erro ao desbloquear usuário." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    return res.json({ id: Number(id), is_blocked: false });
  });
});

/**
 * PATCH /users/:id/role
 * Atualiza a role do usuário: 'admin' ou 'member'
 * Regras:
 *  - apenas admin pode chamar
 *  - não pode remover o próprio admin (se tentar mudar sua role para member)
 *  - não pode deixar o sistema sem nenhum admin
 */
router.patch("/:id/role", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;
  const { role } = req.body || {};
  const currentUserId = req.user?.id;

  if (!role || !["admin", "member"].includes(role)) {
    return res.status(400).json({
      error: "Role inválida. Use 'admin' ou 'member'.",
    });
  }

  // Se estiver tentando mudar sua própria role para algo diferente de admin, bloqueia
  if (Number(id) === Number(currentUserId) && role !== "admin") {
    return res.status(400).json({
      error: "Você não pode remover seu próprio acesso de administrador.",
    });
  }

  // Primeiro busca o usuário alvo
  db.get(
    "SELECT id, role FROM users WHERE id = ?",
    [id],
    (err, userTarget) => {
      if (err) {
        console.error("[users] Erro ao buscar usuário para atualizar role:", err.message);
        return res
          .status(500)
          .json({ error: "Erro ao buscar usuário para atualização." });
      }

      if (!userTarget) {
        return res.status(404).json({ error: "Usuário não encontrado." });
      }

      // Se ele é admin hoje e queremos tirar o admin, checa se não é o último admin
      if (userTarget.role === "admin" && role !== "admin") {
        const sqlAdmins = `
          SELECT COUNT(*) AS total_admins
          FROM users
          WHERE role = 'admin'
        `;
        db.get(sqlAdmins, [], (errAdmins, rowAdmins) => {
          if (errAdmins) {
            console.error(
              "[users] Erro ao contar admins:",
              errAdmins.message
            );
            return res
              .status(500)
              .json({ error: "Erro ao validar admins existentes." });
          }

          const totalAdmins = rowAdmins?.total_admins || 0;
          if (totalAdmins <= 1) {
            return res.status(400).json({
              error:
                "Não é possível remover o último administrador do sistema.",
            });
          }

          // Agora pode atualizar a role
          updateUserRole(id, role, res);
        });
      } else {
        // Caso comum: apenas atualiza a role
        updateUserRole(id, role, res);
      }
    }
  );
});

function updateUserRole(id, role, res) {
  const sql = `
    UPDATE users
    SET role = ?
    WHERE id = ?
  `;
  db.run(sql, [role, id], function (err) {
    if (err) {
      console.error("[users] Erro ao atualizar role do usuário:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao atualizar role do usuário." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    return res.json({
      id: Number(id),
      role,
    });
  });
}

module.exports = router;
