// backend/routes/pdfs.js
const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const mime = require("mime-types");
const jwt = require("jsonwebtoken");
const { db } = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");
const { JWT_SECRET } = require("../config/env");
const convertkit = require("../services/convertkit");

const router = express.Router();

// Garante que a pasta de uploads existe
const uploadDir = path.join(__dirname, "..", "uploads", "pdfs");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuração do Multer para receber apenas PDFs
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = mime.extension(file.mimetype) || "pdf";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + "." + ext);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Apenas arquivos PDF são permitidos."));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB
  },
});

// Utilitário simples pra pegar IP real
function getClientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  if (xff) {
    return String(xff).split(",")[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || "desconhecido";
}

/**
 * POST /pdfs/upload
 * Upload de PDF vinculado a um artigo, apenas ADMIN
 * Body:
 *  - article_id (opcional)
 *  - access_rule: 'free' | 'register' | 'members'
 * File:
 *  - campo 'file' (multipart/form-data)
 */
router.post(
  "/upload",
  authRequired,
  adminOnly,
  upload.single("file"),
  (req, res) => {
    const { article_id, access_rule } = req.body || {};
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "Arquivo PDF é obrigatório." });
    }

    const allowedRules = ["free", "register", "members"];
    const rule = allowedRules.includes(access_rule) ? access_rule : "members";

    const sql = `
      INSERT INTO pdfs (article_id, filename, original_name, access_rule, created_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `;
    const params = [
      article_id || null,
      file.filename,
      file.originalname,
      rule,
    ];

    db.run(sql, params, function (err) {
      if (err) {
        console.error("Erro ao salvar registro do PDF:", err.message);
        return res
          .status(500)
          .json({ error: "Erro ao salvar registro do PDF." });
      }

      return res.status(201).json({
        id: this.lastID,
        article_id: article_id || null,
        filename: file.filename,
        original_name: file.originalname,
        access_rule: rule,
      });
    });
  }
);

/**
 * GET /pdfs
 * Lista PDFs (apenas ADMIN), com filtro opcional por article_id
 */
router.get("/", authRequired, adminOnly, (req, res) => {
  const { article_id } = req.query || {};

  let sql = `
    SELECT p.id, p.article_id, p.filename, p.original_name, p.access_rule,
           p.created_at, a.title AS article_title
    FROM pdfs p
    LEFT JOIN articles a ON p.article_id = a.id
  `;
  const params = [];

  if (article_id) {
    sql += " WHERE p.article_id = ?";
    params.push(article_id);
  }

  sql += " ORDER BY p.created_at DESC";

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("Erro ao listar PDFs:", err.message);
      return res.status(500).json({ error: "Erro ao listar PDFs." });
    }
    return res.json(rows);
  });
});

/**
 * GET /pdfs/:id/download
 * Download do PDF com tracking
 * - Respeita regra de acesso:
 *    free      -> qualquer um pode baixar
 *    register  -> precisa estar logado (user_id)
 *    members   -> precisa estar logado (user_id)
 * - Registra em downloads:
 *    pdf_id, user_id (se tiver), ip, user_agent, data/hora
 * - Integra com ConvertKit (quando usuário logado e config presente)
 */
router.get("/:id/download", async (req, res) => {
  const { id } = req.params;

  // Tenta identificar usuário a partir do token, se houver
  let userId = null;
  let userEmail = null;

  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      userId = payload.id;
      userEmail = payload.email || null;
    } catch (err) {
      // Se o token for inválido, só ignoramos (visitante)
      console.warn("Token inválido em download (tratado como visitante).");
    }
  }

  const sqlPdf = `
    SELECT
      p.*,
      a.title AS article_title,
      a.segment AS article_segment
    FROM pdfs p
    LEFT JOIN articles a ON p.article_id = a.id
    WHERE p.id = ?
    LIMIT 1
  `;

  db.get(sqlPdf, [id], (err, pdf) => {
    if (err) {
      console.error("Erro ao buscar PDF:", err.message);
      return res.status(500).json({ error: "Erro ao buscar PDF." });
    }
    if (!pdf) {
      return res.status(404).json({ error: "PDF não encontrado." });
    }

    // Regra de acesso
    if (pdf.access_rule === "members" || pdf.access_rule === "register") {
      if (!userId) {
        return res.status(401).json({
          error:
            "Este PDF é restrito. Faça login para poder realizar o download.",
        });
      }
    }

    const filePath = path.join(uploadDir, pdf.filename);

    if (!fs.existsSync(filePath)) {
      return res
        .status(410)
        .json({ error: "Arquivo físico não encontrado no servidor." });
    }

    const ip = getClientIp(req);
    const userAgent = req.headers["user-agent"] || null;

    // Registra log de download
    const insertLog = `
      INSERT INTO downloads (pdf_id, user_id, ip, user_agent, downloaded_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `;
    db.run(insertLog, [pdf.id, userId, ip, userAgent], (logErr) => {
      if (logErr) {
        console.error("Erro ao registrar download:", logErr.message);
      }

      // Integração ConvertKit: se usuário logado e e-mail disponível
      if (userEmail) {
        convertkit
          .tagDownload({
            email: userEmail,
            pdfName: pdf.original_name,
            articleTitle: pdf.article_title || null,
            segment: pdf.article_segment || null,
          })
          .catch((e) =>
            console.error("[ConvertKit] falha ao marcar download:", e)
          );
      }

      // Mesmo se der erro no log ou no ConvertKit, ainda permitimos o download
      res.download(filePath, pdf.original_name || "arquivo.pdf");
    });
  });
});

module.exports = router;
