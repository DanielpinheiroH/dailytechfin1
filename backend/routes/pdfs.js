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

// Helper de regra de acesso
const ALLOWED_RULES = ["free", "register", "members"];
function normalizeAccessRule(rule) {
  if (!rule) return "members";
  const r = String(rule).toLowerCase();
  return ALLOWED_RULES.includes(r) ? r : "members";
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

    const rule = normalizeAccessRule(access_rule);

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
 * GET /pdfs/:id/download
 * Download do PDF com tracking
 * - Respeita regra de acesso:
 *    free      -> qualquer um pode baixar
 *    register  -> precisa estar logado (user_id)
 *    members   -> precisa estar logado (user_id)
 * - Registra em downloads:
 *    pdf_id, user_id (se tiver), ip, user_agent, data/hora
 */
router.get("/:id/download", async (req, res) => {
  const { id } = req.params;

  // Tenta identificar usuário a partir do token, se houver
  let userId = null;
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      userId = payload.id;
    } catch (err) {
      // Se o token for inválido, só ignoramos (visitante)
      console.warn("Token inválido em download (tratado como visitante).");
    }
  }

  db.get("SELECT * FROM pdfs WHERE id = ?", [id], (err, pdf) => {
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
      // Mesmo se der erro no log, ainda permitimos o download
      res.download(filePath, pdf.original_name || "arquivo.pdf");
    });
  });
});

/**
 * GET /pdfs
 * Lista PDFs (apenas ADMIN), com filtro opcional por article_id
 * e access_rule
 */
router.get("/", authRequired, adminOnly, (req, res) => {
  const { article_id, access_rule } = req.query || {};

  let sql = `
    SELECT p.id,
           p.article_id,
           p.filename,
           p.original_name,
           p.access_rule,
           p.created_at,
           a.title AS article_title
    FROM pdfs p
    LEFT JOIN articles a ON p.article_id = a.id
    WHERE 1=1
  `;
  const params = [];

  if (article_id) {
    sql += " AND p.article_id = ?";
    params.push(article_id);
  }

  if (access_rule) {
    const rule = normalizeAccessRule(access_rule);
    sql += " AND p.access_rule = ?";
    params.push(rule);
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
 * GET /pdfs/:id
 * Detalhe de um PDF (apenas ADMIN)
 */
router.get("/:id", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT
      p.id,
      p.article_id,
      p.filename,
      p.original_name,
      p.access_rule,
      p.created_at,
      a.title AS article_title,
      a.segment AS article_segment
    FROM pdfs p
    LEFT JOIN articles a ON p.article_id = a.id
    WHERE p.id = ?
    LIMIT 1
  `;

  db.get(sql, [id], (err, row) => {
    if (err) {
      console.error("Erro ao buscar PDF:", err.message);
      return res.status(500).json({ error: "Erro ao buscar PDF." });
    }
    if (!row) {
      return res.status(404).json({ error: "PDF não encontrado." });
    }

    return res.json(row);
  });
});

/**
 * PUT /pdfs/:id
 * Atualiza metadados do PDF (apenas ADMIN)
 * Body:
 *  - article_id (opcional, pode ser null para desvincular)
 *  - access_rule: 'free' | 'register' | 'members' (opcional)
 *  - original_name (opcional, se quiser ajustar o nome exibido)
 */
router.put("/:id", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;
  const { article_id, access_rule, original_name } = req.body || {};

  db.get("SELECT * FROM pdfs WHERE id = ?", [id], (err, pdf) => {
    if (err) {
      console.error("Erro ao buscar PDF para update:", err.message);
      return res.status(500).json({ error: "Erro ao buscar PDF." });
    }
    if (!pdf) {
      return res.status(404).json({ error: "PDF não encontrado." });
    }

    const newArticleId =
      article_id === null || article_id === "" ? null : article_id || pdf.article_id;
    const newAccessRule = access_rule
      ? normalizeAccessRule(access_rule)
      : pdf.access_rule;
    const newOriginalName =
      typeof original_name === "string" && original_name.trim() !== ""
        ? original_name.trim()
        : pdf.original_name;

    const sql = `
      UPDATE pdfs
      SET article_id = ?, access_rule = ?, original_name = ?
      WHERE id = ?
    `;
    const params = [newArticleId, newAccessRule, newOriginalName, id];

    db.run(sql, params, function (err2) {
      if (err2) {
        console.error("Erro ao atualizar PDF:", err2.message);
        return res.status(500).json({ error: "Erro ao atualizar PDF." });
      }

      return res.json({
        id: Number(id),
        article_id: newArticleId,
        access_rule: newAccessRule,
        original_name: newOriginalName,
      });
    });
  });
});

/**
 * DELETE /pdfs/:id
 * Remove o PDF (registro + arquivo físico) - apenas ADMIN
 */
router.delete("/:id", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;

  db.get("SELECT * FROM pdfs WHERE id = ?", [id], (err, pdf) => {
    if (err) {
      console.error("Erro ao buscar PDF para delete:", err.message);
      return res.status(500).json({ error: "Erro ao buscar PDF." });
    }
    if (!pdf) {
      return res.status(404).json({ error: "PDF não encontrado." });
    }

    const filePath = path.join(uploadDir, pdf.filename);

    const deleteSql = "DELETE FROM pdfs WHERE id = ?";
    db.run(deleteSql, [id], function (err2) {
      if (err2) {
        console.error("Erro ao deletar registro do PDF:", err2.message);
        return res
          .status(500)
          .json({ error: "Erro ao deletar registro do PDF." });
      }

      // Tenta apagar o arquivo físico (se existir)
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (fsErr) => {
          if (fsErr) {
            console.error(
              "Erro ao remover arquivo físico do PDF:",
              fsErr.message
            );
            // Mas já deletamos o registro. Só logamos o erro.
          }
        });
      }

      // 204 = sem conteúdo, mas pra facilitar front podemos mandar 200 com JSON
      return res.json({
        message: "PDF removido com sucesso.",
        id: Number(id),
      });
    });
  });
});

module.exports = router;
