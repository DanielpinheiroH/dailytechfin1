// backend/routes/articles.js
const express = require("express");
const jwt = require("jsonwebtoken");
const { db } = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");
const { JWT_SECRET } = require("../config/env");

const router = express.Router();

/**
 * Utilitário simples pra pegar IP real
 */
function getClientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  if (xff) {
    return String(xff).split(",")[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || "desconhecido";
}

/**
 * Tenta extrair user_id do token, se houver.
 * Não lança erro se o token estiver inválido.
 */
function getUserIdFromAuthHeader(req) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) return { userId: null, email: null };

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return { userId: payload.id || null, email: payload.email || null };
  } catch (err) {
    console.warn("[articles] Token inválido (tratado como visitante).");
    return { userId: null, email: null };
  }
}

/**
 * GET /articles
 * Lista apenas artigos publicados (uso público) com views_count
 */
router.get("/", (req, res) => {
  const sql = `
    SELECT
      a.id,
      a.title,
      a.slug,
      a.segment,
      a.content,
      a.is_published,
      a.created_at,
      a.updated_at,
      (
        SELECT COUNT(*)
        FROM article_views v
        WHERE v.article_id = a.id
      ) AS views_count
    FROM articles a
    WHERE a.is_published = 1
    ORDER BY a.created_at DESC
  `;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Erro ao listar artigos:", err.message);
      return res.status(500).json({ error: "Erro ao listar artigos." });
    }
    return res.json(rows);
  });
});

/**
 * GET /articles/:id
 * Busca artigo publicado + registra visualização em article_views
 */
router.get("/:id", (req, res) => {
  const { id } = req.params;
  const { userId } = getUserIdFromAuthHeader(req);
  const ip = getClientIp(req);
  const userAgent = req.headers["user-agent"] || null;

  const sql = `
    SELECT
      a.id,
      a.title,
      a.slug,
      a.segment,
      a.content,
      a.is_published,
      a.created_at,
      a.updated_at,
      (
        SELECT COUNT(*)
        FROM article_views v
        WHERE v.article_id = a.id
      ) AS views_count
    FROM articles a
    WHERE a.id = ? AND a.is_published = 1
    LIMIT 1
  `;
  db.get(sql, [id], (err, article) => {
    if (err) {
      console.error("Erro ao buscar artigo:", err.message);
      return res.status(500).json({ error: "Erro ao buscar artigo." });
    }
    if (!article) {
      return res.status(404).json({ error: "Artigo não encontrado." });
    }

    // Registra visualização de forma assíncrona (não bloqueia resposta)
    const insertView = `
      INSERT INTO article_views (article_id, user_id, ip, user_agent, viewed_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `;
    db.run(insertView, [article.id, userId, ip, userAgent], (viewErr) => {
      if (viewErr) {
        console.error("Erro ao registrar visualização de artigo:", viewErr.message);
      }
      // mesmo com erro de log, ainda retornamos o artigo
      return res.json(article);
    });
  });
});

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

/**
 * POST /articles (admin)
 */
router.post("/", authRequired, adminOnly, (req, res) => {
  const { title, segment, content, is_published } = req.body || {};

  if (!title) {
    return res.status(400).json({ error: "Título é obrigatório." });
  }

  const slug = slugify(title);
  const publishedFlag = is_published ? 1 : 0;

  const sql = `
    INSERT INTO articles (title, slug, segment, content, is_published, created_at)
    VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `;
  const params = [title, slug, segment || null, content || null, publishedFlag];

  db.run(sql, params, function (err) {
    if (err) {
      console.error("Erro ao criar artigo:", err.message);
      if (err.message.includes("UNIQUE constraint failed: articles.slug")) {
        return res.status(409).json({
          error: "Já existe um artigo com um slug gerado a partir desse título.",
        });
      }
      return res.status(500).json({ error: "Erro ao criar artigo." });
    }

    return res.status(201).json({
      id: this.lastID,
      title,
      slug,
      segment: segment || null,
      content: content || null,
      is_published: !!publishedFlag,
    });
  });
});

/**
 * PUT /articles/:id (admin)
 */
router.put("/:id", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;
  const { title, segment, content, is_published } = req.body || {};

  db.get("SELECT * FROM articles WHERE id = ?", [id], (err, article) => {
    if (err) {
      console.error("Erro ao buscar artigo para atualização:", err.message);
      return res.status(500).json({ error: "Erro interno." });
    }
    if (!article) {
      return res.status(404).json({ error: "Artigo não encontrado." });
    }

    const newTitle = title || article.title;
    const newSlug = slugify(newTitle);
    const newSegment = segment !== undefined ? segment : article.segment;
    const newContent = content !== undefined ? content : article.content;
    const newPublished =
      typeof is_published === "boolean"
        ? is_published
        : !!article.is_published;

    const sql = `
      UPDATE articles
      SET title = ?, slug = ?, segment = ?, content = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    const params = [
      newTitle,
      newSlug,
      newSegment,
      newContent,
      newPublished ? 1 : 0,
      id,
    ];

    db.run(sql, params, function (err2) {
      if (err2) {
        console.error("Erro ao atualizar artigo:", err2.message);
        if (err2.message.includes("UNIQUE constraint failed: articles.slug")) {
          return res.status(409).json({
            error: "Já existe um artigo com um slug gerado a partir desse título.",
          });
        }
        return res
          .status(500)
          .json({ error: "Erro ao atualizar artigo." });
      }

      return res.json({
        id: Number(id),
        title: newTitle,
        slug: newSlug,
        segment: newSegment,
        content: newContent,
        is_published: newPublished,
      });
    });
  });
});

/**
 * DELETE /articles/:id (admin)
 */
router.delete("/:id", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM articles WHERE id = ?";
  db.run(sql, [id], function (err) {
    if (err) {
      console.error("Erro ao deletar artigo:", err.message);
      return res.status(500).json({ error: "Erro ao deletar artigo." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Artigo não encontrado." });
    }

    return res.status(204).send();
  });
});

module.exports = router;
