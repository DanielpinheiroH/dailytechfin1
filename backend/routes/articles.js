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

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

/**
 * access_rule: normalização
 * Valores permitidos:
 *   - "free"   → leitura/download livre
 *   - "signup" → exige cadastro (login gratuito)
 *   - "member" → só membros pagantes (ou área de membros)
 */
const ACCESS_RULES = ["free", "signup", "member"];

function normalizeAccessRule(value) {
  if (!value) return "free";
  const v = String(value).toLowerCase().trim();
  if (ACCESS_RULES.includes(v)) return v;
  return "free";
}

/**
 * Converte pdf_ids enviados pelo front em array de inteiros
 */
function parsePdfIds(pdf_ids) {
  if (!Array.isArray(pdf_ids)) return [];
  return pdf_ids
    .map((x) => Number(x))
    .filter((n) => Number.isInteger(n) && n > 0);
}

/**
 * Atualiza vínculo de PDFs com um artigo.
 * Estratégia:
 *  - zera article_id de todos os PDFs que hoje apontam pra esse artigo
 *  - seta article_id = articleId para todos os ids em pdfIds
 */
function updateArticlePdfs(articleId, pdfIds, callback) {
  db.run(
    "UPDATE pdfs SET article_id = NULL WHERE article_id = ?",
    [articleId],
    function (err) {
      if (err) {
        console.error(
          "[articles] Erro ao limpar vínculos de PDFs:",
          err.message
        );
        return callback(err);
      }

      if (!Array.isArray(pdfIds) || pdfIds.length === 0) {
        return callback(null);
      }

      const placeholders = pdfIds.map(() => "?").join(",");
      const params = [articleId, ...pdfIds];
      const sql = `UPDATE pdfs SET article_id = ? WHERE id IN (${placeholders})`;

      db.run(sql, params, function (err2) {
        if (err2) {
          console.error(
            "[articles] Erro ao vincular PDFs ao artigo:",
            err2.message
          );
          return callback(err2);
        }
        return callback(null);
      });
    }
  );
}

/* ========================================================================== */
/*                           ROTAS ADMIN DE ARTIGOS                           */
/* ========================================================================== */

/**
 * GET /articles/admin
 * Lista artigos para o painel admin (inclui rascunhos).
 * Query params:
 *  - q: busca em title / slug / segment
 *  - segment
 *  - is_published: "1" | "0"
 *  - limit / offset
 */
router.get("/admin", authRequired, adminOnly, (req, res) => {
  const {
    q,
    segment,
    is_published,
    limit: limitStr,
    offset: offsetStr,
  } = req.query || {};

  const limit = parseInt(limitStr, 10) || 50;
  const offset = parseInt(offsetStr, 10) || 0;

  let sql = `
    SELECT
      a.id,
      a.title,
      a.slug,
      a.segment,
      a.access_rule,
      a.content,
      a.is_published,
      a.created_at,
      a.updated_at,
      (
        SELECT COUNT(*)
        FROM article_views v
        WHERE v.article_id = a.id
      ) AS views_count,
      (
        SELECT COUNT(*)
        FROM pdfs p
        WHERE p.article_id = a.id
      ) AS pdfs_count
    FROM articles a
    WHERE 1=1
  `;

  const params = [];

  if (q && String(q).trim() !== "") {
    const like = `%${String(q).trim()}%`;
    sql += `
      AND (
        a.title LIKE ?
        OR a.slug LIKE ?
        OR a.segment LIKE ?
      )
    `;
    params.push(like, like, like);
  }

  if (segment && String(segment).trim() !== "") {
    sql += " AND a.segment = ?";
    params.push(String(segment).trim());
  }

  if (is_published === "1") {
    sql += " AND a.is_published = 1";
  } else if (is_published === "0") {
    sql += " AND a.is_published = 0";
  }

  sql += `
    ORDER BY a.created_at DESC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("[articles/admin] Erro ao listar artigos:", err.message);
      return res.status(500).json({ error: "Erro ao listar artigos." });
    }

    return res.json({
      limit,
      offset,
      total: rows.length,
      data: rows,
    });
  });
});

/**
 * GET /articles/:id/admin
 * Busca um artigo específico + PDFs vinculados (para edição no painel).
 */
router.get("/:id/admin", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;

  const sqlArticle = `
    SELECT
      a.id,
      a.title,
      a.slug,
      a.segment,
      a.access_rule,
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
    WHERE a.id = ?
    LIMIT 1
  `;

  db.get(sqlArticle, [id], (err, article) => {
    if (err) {
      console.error(
        "[articles/:id/admin] Erro ao buscar artigo:",
        err.message
      );
      return res.status(500).json({ error: "Erro ao buscar artigo." });
    }

    if (!article) {
      return res.status(404).json({ error: "Artigo não encontrado." });
    }

    const sqlPdfs = `
      SELECT
        p.id,
        p.original_name,
        p.access_rule,
        p.article_id
      FROM pdfs p
      WHERE p.article_id = ?
      ORDER BY p.original_name
    `;

    db.all(sqlPdfs, [id], (errPdfs, pdfs) => {
      if (errPdfs) {
        console.error(
          "[articles/:id/admin] Erro ao listar PDFs do artigo:",
          errPdfs.message
        );
        return res
          .status(500)
          .json({ error: "Erro ao listar PDFs vinculados." });
      }

      return res.json({
        ...article,
        pdfs: pdfs || [],
      });
    });
  });
});

/**
 * POST /articles (admin)
 * Cria artigo com access_rule + possibilidade de vincular PDFs.
 * Body:
 *  - title (obrigatório)
 *  - segment
 *  - content
 *  - is_published (boolean)
 *  - access_rule: 'free' | 'signup' | 'member'
 *  - pdf_ids: [1,2,3] (opcional)
 */
router.post("/", authRequired, adminOnly, (req, res) => {
  const {
    title,
    segment,
    content,
    is_published,
    access_rule,
    pdf_ids,
  } = req.body || {};

  if (!title) {
    return res.status(400).json({ error: "Título é obrigatório." });
  }

  const slug = slugify(title);
  const publishedFlag = is_published ? 1 : 0;
  const normalizedAccessRule = normalizeAccessRule(access_rule);
  const pdfIds = parsePdfIds(pdf_ids);

  const sql = `
    INSERT INTO articles (title, slug, segment, content, is_published, access_rule, created_at)
    VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `;
  const params = [
    title,
    slug,
    segment || null,
    content || null,
    publishedFlag,
    normalizedAccessRule,
  ];

  db.run(sql, params, function (err) {
    if (err) {
      console.error("[articles] Erro ao criar artigo:", err.message);
      if (err.message.includes("UNIQUE constraint failed: articles.slug")) {
        return res.status(409).json({
          error: "Já existe um artigo com um slug gerado a partir desse título.",
        });
      }
      return res.status(500).json({ error: "Erro ao criar artigo." });
    }

    const articleId = this.lastID;

    updateArticlePdfs(articleId, pdfIds, (linkErr) => {
      if (linkErr) {
        // logamos, mas ainda retornamos o artigo criado
        console.error(
          "[articles] Erro ao atualizar PDFs do artigo recém-criado:",
          linkErr.message
        );
      }

      return res.status(201).json({
        id: articleId,
        title,
        slug,
        segment: segment || null,
        content: content || null,
        is_published: !!publishedFlag,
        access_rule: normalizedAccessRule,
      });
    });
  });
});

/**
 * PUT /articles/:id (admin)
 * Atualiza artigo + access_rule + PDFs vinculados.
 * Body:
 *  - title
 *  - segment
 *  - content
 *  - is_published (boolean)
 *  - access_rule
 *  - pdf_ids: [1,2,3]
 */
router.put("/:id", authRequired, adminOnly, (req, res) => {
  const { id } = req.params;
  const {
    title,
    segment,
    content,
    is_published,
    access_rule,
    pdf_ids,
  } = req.body || {};

  db.get("SELECT * FROM articles WHERE id = ?", [id], (err, article) => {
    if (err) {
      console.error(
        "[articles] Erro ao buscar artigo para atualização:",
        err.message
      );
      return res.status(500).json({ error: "Erro interno." });
    }
    if (!article) {
      return res.status(404).json({ error: "Artigo não encontrado." });
    }

    const newTitle = title || article.title;
    const newSlug = slugify(newTitle);
    const newSegment =
      segment !== undefined && segment !== null ? segment : article.segment;
    const newContent =
      content !== undefined && content !== null ? content : article.content;
    const newPublished =
      typeof is_published === "boolean"
        ? is_published
        : !!article.is_published;
    const newAccessRule =
      access_rule !== undefined && access_rule !== null
        ? normalizeAccessRule(access_rule)
        : normalizeAccessRule(article.access_rule);

    const sql = `
      UPDATE articles
      SET title = ?, slug = ?, segment = ?, content = ?, is_published = ?, access_rule = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    const params = [
      newTitle,
      newSlug,
      newSegment,
      newContent,
      newPublished ? 1 : 0,
      newAccessRule,
      id,
    ];

    db.run(sql, params, function (err2) {
      if (err2) {
        console.error("[articles] Erro ao atualizar artigo:", err2.message);
        if (err2.message.includes("UNIQUE constraint failed: articles.slug")) {
          return res.status(409).json({
            error:
              "Já existe um artigo com um slug gerado a partir desse título.",
          });
        }
        return res
          .status(500)
          .json({ error: "Erro ao atualizar artigo." });
      }

      const pdfIds = parsePdfIds(pdf_ids);

      updateArticlePdfs(id, pdfIds, (linkErr) => {
        if (linkErr) {
          console.error(
            "[articles] Erro ao atualizar PDFs vinculados ao artigo:",
            linkErr.message
          );
          // ainda assim retornamos o artigo atualizado
        }

        return res.json({
          id: Number(id),
          title: newTitle,
          slug: newSlug,
          segment: newSegment,
          content: newContent,
          is_published: newPublished,
          access_rule: newAccessRule,
        });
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
      console.error("[articles] Erro ao deletar artigo:", err.message);
      return res.status(500).json({ error: "Erro ao deletar artigo." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Artigo não encontrado." });
    }

    return res.status(204).send();
  });
});

/* ========================================================================== */
/*                           ROTAS PÚBLICAS DE ARTIGOS                        */
/* ========================================================================== */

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
      a.access_rule,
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
      console.error(
        "[articles] Erro ao listar artigos (query completa):",
        err.message
      );

      // Fallback: tenta uma query mais simples pra não quebrar o site
      const fallbackSql = `
        SELECT
          id,
          title,
          content
        FROM articles
        ORDER BY id DESC
      `;
      db.all(fallbackSql, [], (err2, rows2) => {
        if (err2) {
          console.error(
            "[articles] Fallback também falhou ao listar artigos:",
            err2.message
          );
          return res.status(500).json({ error: "Erro ao listar artigos." });
        }
        console.warn(
          "[articles] Usando fallback simples em /articles (sem views_count, segment, etc.)"
        );
        return res.json(rows2);
      });

      return;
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
      a.access_rule,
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
      console.error("[articles] Erro ao buscar artigo:", err.message);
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
        console.error(
          "[articles] Erro ao registrar visualização de artigo:",
          viewErr.message
        );
      }
      // mesmo com erro de log, ainda retornamos o artigo
      return res.json(article);
    });
  });
});

module.exports = router;
