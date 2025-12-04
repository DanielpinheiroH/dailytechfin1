// backend/routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { db } = require("../db/db");
const { JWT_SECRET } = require("../config/env");
const { authRequired } = require("../middleware/auth");
const convertkit = require("../services/convertkit");
const { sendPasswordResetEmail } = require("../services/passwordResetMail");

const router = express.Router();

// Helper: valida força mínima da senha (bem simples por enquanto)
function isPasswordWeak(password) {
  if (!password || password.length < 6) return true;
  return false;
}

/**
 * Helper pra pegar IP real
 */
function getClientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  if (xff) {
    return String(xff).split(",")[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || "desconhecido";
}

/**
 * Registra tentativa de login na tabela login_logs
 *
 * @param {object} options
 *  - userId: número ou null
 *  - emailInput: string ou null
 *  - success: boolean
 *  - req: Express Request
 */
function logLoginAttempt({ userId, emailInput, success, req }) {
  const ip = getClientIp(req);
  const userAgent = req.headers["user-agent"] || null;

  const sql = `
    INSERT INTO login_logs (user_id, email_input, success, ip, user_agent, created_at)
    VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `;
  const params = [
    userId || null,
    emailInput || null,
    success ? 1 : 0,
    ip,
    userAgent,
  ];

  db.run(sql, params, (err) => {
    if (err) {
      console.error("[auth] Erro ao registrar login_logs:", err.message);
    }
  });
}

// POST /auth/register  -> cria membro normal
router.post("/register", (req, res) => {
  const { name, email, password } = req.body || {};

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "E-mail e senha são obrigatórios." });
  }

  if (isPasswordWeak(password)) {
    return res.status(400).json({
      error: "Senha muito fraca. Use pelo menos 6 caracteres.",
    });
  }

  const password_hash = bcrypt.hashSync(password, 10);

  const stmt = db.prepare(
    "INSERT INTO users (name, email, password_hash, role, is_blocked) VALUES (?, ?, ?, 'member', 0)"
  );

  stmt.run(name || null, email, password_hash, function (err) {
    if (err) {
      console.error("Erro ao registrar usuário:", err.message);
      if (err.message.includes("UNIQUE constraint failed")) {
        return res.status(409).json({ error: "E-mail já cadastrado." });
      }
      return res.status(500).json({ error: "Erro ao registrar usuário." });
    }

    // Dispara integração com ConvertKit de forma assíncrona (não bloqueia resposta)
    if (email) {
      convertkit
        .subscribeOnRegister({ email, name })
        .catch((e) =>
          console.error("[ConvertKit] falha ao inscrever no registro:", e)
        );
    }

    return res.status(201).json({
      id: this.lastID,
      name,
      email,
      role: "member",
      is_blocked: false,
    });
  });
});

// POST /auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    // loga tentativa inválida (sem email/senha)
    logLoginAttempt({
      userId: null,
      emailInput: email || null,
      success: false,
      req,
    });

    return res
      .status(400)
      .json({ error: "E-mail e senha são obrigatórios." });
  }

  db.get("SELECT * FROM users WHERE email = ?", [email], (err, user) => {
    if (err) {
      console.error("Erro ao buscar usuário:", err.message);

      // loga tentativa falha por erro interno
      logLoginAttempt({
        userId: null,
        emailInput: email,
        success: false,
        req,
      });

      return res.status(500).json({ error: "Erro ao buscar usuário." });
    }

    if (!user) {
      // loga tentativa com e-mail inexistente
      logLoginAttempt({
        userId: null,
        emailInput: email,
        success: false,
        req,
      });

      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    // Bloqueado não pode logar
    if (user.is_blocked) {
      // loga tentativa de login em conta bloqueada
      logLoginAttempt({
        userId: user.id,
        emailInput: email,
        success: false,
        req,
      });

      return res.status(403).json({
        error: "Este usuário está bloqueado. Contate o administrador.",
      });
    }

    const ok = bcrypt.compareSync(password, user.password_hash);
    if (!ok) {
      // loga tentativa com senha incorreta
      logLoginAttempt({
        userId: user.id,
        emailInput: email,
        success: false,
        req,
      });

      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

    // loga sucesso
    logLoginAttempt({
      userId: user.id,
      emailInput: email,
      success: true,
      req,
    });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_blocked: !!user.is_blocked,
      },
    });
  });
});

// GET /auth/me
router.get("/me", authRequired, (req, res) => {
  return res.json({ user: req.user });
});

// POST /auth/create-admin  -> primeiro admin
router.post("/create-admin", (req, res) => {
  const { name, email, password } = req.body || {};

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "E-mail e senha são obrigatórios." });
  }

  if (isPasswordWeak(password)) {
    return res.status(400).json({
      error: "Senha muito fraca. Use pelo menos 6 caracteres.",
    });
  }

  const password_hash = bcrypt.hashSync(password, 10);

  db.get(
    "SELECT * FROM users WHERE role = 'admin' LIMIT 1",
    [],
    (err, existingAdmin) => {
      if (err) {
        console.error("Erro ao verificar admin:", err.message);
        return res.status(500).json({ error: "Erro interno." });
      }

      if (existingAdmin) {
        return res.status(403).json({
          error:
            "Já existe um administrador cadastrado. Remova esta rota em produção.",
        });
      }

      const stmt = db.prepare(
        "INSERT INTO users (name, email, password_hash, role, is_blocked) VALUES (?, ?, ?, 'admin', 0)"
      );
      stmt.run(name || "Administrador", email, password_hash, function (err2) {
        if (err2) {
          console.error("Erro ao criar admin:", err2.message);
          if (err2.message.includes("UNIQUE constraint failed")) {
            return res
              .status(409)
              .json({ error: "E-mail já está em uso." });
          }
          return res.status(500).json({ error: "Erro ao criar admin." });
        }

        return res.status(201).json({
          id: this.lastID,
          name: name || "Administrador",
          email,
          role: "admin",
          is_blocked: false,
          message:
            "Administrador criado com sucesso. Depois desabilite esta rota.",
        });
      });
    }
  );
});

/**
 * POST /auth/forgot-password
 *
 * Body: { email }
 *
 * Sempre responde 200 com mensagem genérica,
 * independentemente de o e-mail existir ou não.
 */
router.post("/forgot-password", (req, res) => {
  const { email } = req.body || {};

  if (!email) {
    return res.status(400).json({ error: "E-mail é obrigatório." });
  }

  db.get(
    "SELECT id, email, name FROM users WHERE email = ?",
    [email],
    (err, user) => {
      if (err) {
        console.error("Erro ao buscar usuário em forgot-password:", err.message);
        return res
          .status(500)
          .json({ error: "Erro ao processar solicitação." });
      }

      // Sempre retornamos resposta genérica para não vazar se o e-mail existe ou não
      const genericResponse = {
        message:
          "Se este e-mail estiver cadastrado, enviaremos um link para redefinir a senha.",
      };

      if (!user) {
        // Não faz nada no banco, só retorna a mensagem genérica
        return res.json(genericResponse);
      }

      // Se existir usuário: gerar token, gravar na tabela e "enviar" e-mail
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // +1h

      // opcional: limpar tokens antigos desse usuário
      const deleteSql = "DELETE FROM password_resets WHERE user_id = ?";
      db.run(deleteSql, [user.id], (delErr) => {
        if (delErr) {
          console.error(
            "Erro ao limpar tokens antigos de reset:",
            delErr.message
          );
          // mesmo assim, tentamos seguir
        }

        const insertSql = `
          INSERT INTO password_resets (user_id, token, expires_at, created_at)
          VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        `;
        db.run(insertSql, [user.id, token, expiresAt], (insErr) => {
          if (insErr) {
            console.error(
              "Erro ao registrar token de reset de senha:",
              insErr.message
            );
            // Não informamos erro específico pro cliente
            return res.json(genericResponse);
          }

          // Chama serviço de envio de e-mail (no momento, console.log)
          try {
            sendPasswordResetEmail({
              email: user.email,
              name: user.name,
              token,
            });
          } catch (emailErr) {
            console.error(
              "Erro ao enviar e-mail de reset de senha (simulado):",
              emailErr
            );
          }

          return res.json(genericResponse);
        });
      });
    }
  );
});

/**
 * POST /auth/reset-password
 *
 * Body: { token, password }
 */
router.post("/reset-password", (req, res) => {
  const { token, password } = req.body || {};

  if (!token || !password) {
    return res
      .status(400)
      .json({ error: "Token e nova senha são obrigatórios." });
  }

  if (isPasswordWeak(password)) {
    return res.status(400).json({
      error: "Senha muito fraca. Use pelo menos 6 caracteres.",
    });
  }

  const sql = `
    SELECT
      pr.id AS reset_id,
      pr.user_id,
      pr.token,
      pr.expires_at,
      pr.used_at,
      u.email,
      u.name
    FROM password_resets pr
    JOIN users u ON pr.user_id = u.id
    WHERE pr.token = ?
    LIMIT 1
  `;

  db.get(sql, [token], (err, row) => {
    if (err) {
      console.error("Erro ao buscar token de reset:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao validar token de redefinição." });
    }

    if (!row) {
      return res
        .status(400)
        .json({ error: "Token inválido ou já utilizado." });
    }

    if (row.used_at) {
      return res
        .status(400)
        .json({ error: "Este token já foi utilizado." });
    }

    const now = new Date();
    const expiresAt = new Date(row.expires_at);
    if (now > expiresAt) {
      return res
        .status(400)
        .json({ error: "Token expirado. Solicite um novo link." });
    }

    const newPasswordHash = bcrypt.hashSync(password, 10);

    // Atualiza senha do usuário
    const updateUserSql = `
      UPDATE users
      SET password_hash = ?
      WHERE id = ?
    `;
    db.run(updateUserSql, [newPasswordHash, row.user_id], (updErr) => {
      if (updErr) {
        console.error(
          "Erro ao atualizar senha do usuário:",
          updErr.message
        );
        return res
          .status(500)
          .json({ error: "Erro ao atualizar senha do usuário." });
      }

      // Marca token como usado
      const updateTokenSql = `
        UPDATE password_resets
        SET used_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;
      db.run(updateTokenSql, [row.reset_id], (tokErr) => {
        if (tokErr) {
          console.error(
            "Erro ao marcar token como usado:",
            tokErr.message
          );
          // mesmo com erro aqui, já atualizamos a senha
        }

        return res.json({
          message: "Senha redefinida com sucesso. Já pode fazer login.",
        });
      });
    });
  });
});

module.exports = router;
