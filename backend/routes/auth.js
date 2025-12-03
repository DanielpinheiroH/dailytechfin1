// backend/routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const { db } = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "segredo_dev_trocar_depois";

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
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'member')"
  );
  stmt.run(name || null, email, password_hash, function (err) {
    if (err) {
      console.error("Erro ao registrar usuário:", err.message);
      if (err.message.includes("UNIQUE constraint failed")) {
        return res.status(409).json({ error: "E-mail já cadastrado." });
      }
      return res.status(500).json({ error: "Erro ao registrar usuário." });
    }

    return res.status(201).json({
      id: this.lastID,
      name,
      email,
      role: "member",
    });
  });
});

// POST /auth/login  -> login de membro ou admin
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
      },
    });
  });
});

// GET /auth/me  -> retorna o usuário logado (testar token)
router.get("/me", authRequired, (req, res) => {
  return res.json({ user: req.user });
});

// POST /auth/create-admin  -> criar o primeiro admin (APENAS enquanto você estiver configurando)
router.post("/create-admin", (req, res) => {
  const { name, email, password } = req.body || {};

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "E-mail e senha são obrigatórios." });
  }

  const password_hash = bcrypt.hashSync(password, 10);

  // Verifica se já existe algum admin. Se existir, bloqueia essa rota.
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
            "Já existe um administrador cadastrado. Essa rota deve ser desativada.",
        });
      }

      const stmt = db.prepare(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')"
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
          message:
            "Administrador criado com sucesso. Lembre-se de desativar essa rota em produção.",
        });
      });
    }
  );
});

module.exports = router;
