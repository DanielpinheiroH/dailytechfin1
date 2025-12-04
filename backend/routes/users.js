// backend/routes/users.js
const express = require("express");
const { db } = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

/**
 * GET /users
 * Lista todos os usuários (admin)
 */
router.get("/", authRequired, adminOnly, (req, res) => {
  const sql = `
    SELECT
      id,
      name,
      email,
      role,
      is_blocked
    FROM users
    ORDER BY role DESC, id ASC
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Erro ao listar usuários:", err.message);
      return res.status(500).json({ error: "Erro ao listar usuários." });
    }

    const data = rows.map((u) => ({
      ...u,
      is_blocked: !!u.is_blocked,
    }));

    return res.json(data);
  });
});

/**
 * GET /users/:id
 * Detalhes de um usuário (admin)
 */
router.get("/:id", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT
      id,
      name,
      email,
      role,
      is_blocked
    FROM users
    WHERE id = ?
    LIMIT 1
  `;
  db.get(sql, [id], (err, user) => {
    if (err) {
      console.error("Erro ao buscar usuário:", err.message);
      return res.status(500).json({ error: "Erro ao buscar usuário." });
    }
    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    user.is_blocked = !!user.is_blocked;
    return res.json(user);
  });
});

/**
 * PATCH /users/:id/block
 * Bloqueia um usuário (admin)
 */
router.patch("/:id/block", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;
  const targetId = parseInt(id, 10);

  if (Number.isNaN(targetId)) {
    return res.status(400).json({ error: "ID inválido." });
  }

  // Não deixa bloquear a si mesmo
  if (targetId === req.user.id) {
    return res
      .status(400)
      .json({ error: "Você não pode bloquear o próprio usuário logado." });
  }

  db.get(
    "SELECT id, role, is_blocked FROM users WHERE id = ?",
    [targetId],
    (err, user) => {
      if (err) {
        console.error("Erro ao buscar usuário para bloqueio:", err.message);
        return res.status(500).json({ error: "Erro interno." });
      }
      if (!user) {
        return res.status(404).json({ error: "Usuário não encontrado." });
      }

      // Opcional: não bloquear admins
      if (user.role === "admin") {
        return res.status(403).json({
          error: "Não é permitido bloquear usuários administradores.",
        });
      }

      if (user.is_blocked) {
        return res
          .status(400)
          .json({ error: "Este usuário já está bloqueado." });
      }

      db.run(
        "UPDATE users SET is_blocked = 1 WHERE id = ?",
        [targetId],
        function (err2) {
          if (err2) {
            console.error("Erro ao bloquear usuário:", err2.message);
            return res
              .status(500)
              .json({ error: "Erro ao bloquear usuário." });
          }

          return res.json({ id: targetId, is_blocked: true });
        }
      );
    }
  );
});

/**
 * PATCH /users/:id/unblock
 * Desbloqueia um usuário (admin)
 */
router.patch("/:id/unblock", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;
  const targetId = parseInt(id, 10);

  if (Number.isNaN(targetId)) {
    return res.status(400).json({ error: "ID inválido." });
  }

  db.get(
    "SELECT id, is_blocked FROM users WHERE id = ?",
    [targetId],
    (err, user) => {
      if (err) {
        console.error("Erro ao buscar usuário para desbloqueio:", err.message);
        return res.status(500).json({ error: "Erro interno." });
      }
      if (!user) {
        return res.status(404).json({ error: "Usuário não encontrado." });
      }

      if (!user.is_blocked) {
        return res
          .status(400)
          .json({ error: "Este usuário já está desbloqueado." });
      }

      db.run(
        "UPDATE users SET is_blocked = 0 WHERE id = ?",
        [targetId],
        function (err2) {
          if (err2) {
            console.error(
              "Erro ao desbloquear usuário:",
              err2.message
            );
            return res
              .status(500)
              .json({ error: "Erro ao desbloquear usuário." });
          }

          return res.json({ id: targetId, is_blocked: false });
        }
      );
    }
  );
});

module.exports = router;
