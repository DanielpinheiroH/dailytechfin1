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
 * GET /articles
 * Lista apenas artigos publicados (uso público),
 * incluindo contagem de visualizações (views_count).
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
      COALESCE(v.views_count, 0) AS views_count
    FROM articles a
    LEFT JOIN (
      SELECT article_id, COUNT(*) AS views_count
      FROM article_views
      GROUP BY article_id
    ) v ON v.article_id = a.id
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
 * Retorna artigo publicado + contagem de views.
 */
router.get("/:id", (req, res) => {
  const { id } = req.params;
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
      COALESCE(v.views_count, 0) AS views_count
    FROM articles a
    LEFT JOIN (
      SELECT article_id, COUNT(*) AS views_count
      FROM article_views
      GROUP BY article_id
    ) v ON v.article_id = a.id
    WHERE a.id = ? AND a.is_published = 1
    LIMIT 1
  `;
  db.get(sql, [id], (err, row) => {
    if (err) {
      console.error("Erro ao buscar artigo:", err.message);
      return res.status(500).json({ error: "Erro ao buscar artigo." });
    }
    if (!row) {
      return res.status(404).json({ error: "Artigo não encontrado." });
    }
    return res.json(row);
  });
});

/**
 * Função utilitária para gerar slug a partir do título
 */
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
 * Cria novo artigo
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
 * Atualiza artigo existente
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
        return res.status(500).json({ error: "Erro ao atualizar artigo." });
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

/**
 * POST /articles/:id/view
 * Registra visualização de artigo (pageview)
 *
 * - Não exige login
 * - Se tiver token Bearer, tenta associar ao user_id
 * - Registra ip, user_agent, viewed_at
 */
router.post("/:id/view", (req, res) => {
  const { id } = req.params;

  const articleId = parseInt(id, 10);
  if (Number.isNaN(articleId)) {
    return res.status(400).json({ error: "ID de artigo inválido." });
  }

  // Verifica se o artigo existe e está publicado
  db.get(
    "SELECT id FROM articles WHERE id = ? AND is_published = 1",
    [articleId],
    (err, article) => {
      if (err) {
        console.error("Erro ao verificar artigo:", err.message);
        return res.status(500).json({ error: "Erro interno." });
      }
      if (!article) {
        return res.status(404).json({ error: "Artigo não encontrado." });
      }

      // Tenta pegar user do token (se tiver)
      let userId = null;
      const authHeader = req.headers.authorization || "";
      if (authHeader.startsWith("Bearer ")) {
        const token = authHeader.slice(7);
        try {
          const payload = jwt.verify(token, JWT_SECRET);
          userId = payload.id;
        } catch (errJwt) {
          console.warn(
            "Token inválido em registro de view (tratado como visitante)."
          );
        }
      }

      const ip = getClientIp(req);
      const userAgent = req.headers["user-agent"] || null;

      const sqlInsert = `
        INSERT INTO article_views (article_id, user_id, ip, user_agent, viewed_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      `;
      db.run(sqlInsert, [articleId, userId, ip, userAgent], function (err2) {
        if (err2) {
          console.error("Erro ao registrar view de artigo:", err2.message);
          return res
            .status(500)
            .json({ error: "Erro ao registrar visualização." });
        }

        // Não precisa retornar dado complexo, só confirmação
        return res.status(201).json({ success: true });
      });
    }
  );
});

module.exports = router; // 👈 IMPORTANTE
