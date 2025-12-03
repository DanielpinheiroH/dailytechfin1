// backend/middleware/auth.js
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/env");

function authRequired(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ error: "Token não informado." });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // payload = { id, email, role }
    req.user = payload;
    next();
  } catch (err) {
    console.error("Erro de token:", err);
    return res.status(401).json({ error: "Token inválido ou expirado." });
  }
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res
      .status(403)
      .json({ error: "Acesso restrito ao administrador." });
  }
  next();
}

module.exports = {
  authRequired,
  adminOnly,
};
