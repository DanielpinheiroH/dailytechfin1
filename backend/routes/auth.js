// backend/routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { db } = require("../db/db");
const { JWT_SECRET } = require("../config/env");
const { authRequired } = require("../middleware/auth");
const convertkit = require("../services/convertkit");

const router = express.Router();

// POST /auth/register  -> cria membro normal
router.post("/register", (req, res) => {
  const { name, email, password } = req.body || {};

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "E-mail e senha são obrigatórios." });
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
    return res
      .status(400)
      .json({ error: "E-mail e senha são obrigatórios." });
  }

  db.get("SELECT * FROM users WHERE email = ?", [email], (err, user) => {
    if (err) {
      console.error("Erro ao buscar usuário:", err.message);
      return res.status(500).json({ error: "Erro ao buscar usuário." });
    }

    if (!user) {
      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    // Bloqueado não pode logar
    if (user.is_blocked) {
      return res.status(403).json({
        error: "Este usuário está bloqueado. Contate o administrador.",
      });
    }

    const ok = bcrypt.compareSync(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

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

module.exports = router;
