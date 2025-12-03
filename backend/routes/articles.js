// backend/routes/articles.js
const express = require("express");
const { db } = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

/**
 * GET /articles
 * Lista apenas artigos publicados (uso público no site)
 */
router.get("/", (req, res) => {
  const sql = `
    SELECT id, title, slug, segment, content, is_published, created_at, updated_at
    FROM articles
    WHERE is_published = 1
    ORDER BY created_at DESC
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
 * Busca um artigo publicado específico (uso público)
 */
router.get("/:id", (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT id, title, slug, segment, content, is_published, created_at, updated_at
    FROM articles
    WHERE id = ? AND is_published = 1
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
 * Função utilitária simples para gerar slug
 */
function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove acentos
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

/**
 * POST /articles
 * Cria artigo (apenas ADMIN)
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
 * PUT /articles/:id
 * Atualiza artigo (apenas ADMIN)
 */
router.put("/:id", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;
  const { title, segment, content, is_published } = req.body || {};

  // busca o artigo atual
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
 * DELETE /articles/:id
 * Remove artigo (apenas ADMIN)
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
