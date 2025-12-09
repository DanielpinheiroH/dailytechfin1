// backend/routes/admin.js
const express = require("express");
const { db } = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

/**
 * GET /admin/overview
 *
 * Retorna um resumo geral para o painel administrativo:
 *  - usuários: total, admins, membros, bloqueados
 *  - artigos: total, publicados, não publicados
 *  - downloads: total, últimos 30 dias, últimos 7 dias, hoje
 *  - views: total, últimos 30 dias, últimos 7 dias, hoje
 *  - top segmentos (downloads / views)
 */
router.get("/overview", authRequired, adminOnly, (req, res) => {
  const result = {
    users: null,
    articles: null,
    downloads: null,
    views: null,
    top_segments_downloads: [],
    top_segments_views: [],
  };

  db.serialize(() => {
    // ---------- BLOCO 1: USUÁRIOS ----------
    const sqlUsers = `
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS total_admins,
        SUM(CASE WHEN role = 'member' THEN 1 ELSE 0 END) AS total_members,
        SUM(CASE WHEN is_blocked = 1 THEN 1 ELSE 0 END) AS total_blocked
      FROM users
    `;

    db.get(sqlUsers, [], (errUsers, rowUsers) => {
      if (errUsers) {
        console.error(
          "[admin/overview] Erro ao buscar resumo de usuários:",
          errUsers.message
        );
        return res
          .status(500)
          .json({ error: "Erro ao buscar resumo de usuários." });
      }

      result.users = {
        total: rowUsers?.total || 0,
        admins: rowUsers?.total_admins || 0,
        members: rowUsers?.total_members || 0,
        blocked: rowUsers?.total_blocked || 0,
      };

      // ---------- BLOCO 2: ARTIGOS ----------
      const sqlArticles = `
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END) AS total_published,
          SUM(CASE WHEN is_published = 0 THEN 1 ELSE 0 END) AS total_unpublished
        FROM articles
      `;

      db.get(sqlArticles, [], (errArt, rowArt) => {
        if (errArt) {
          console.error(
            "[admin/overview] Erro ao buscar resumo de artigos:",
            errArt.message
          );
          return res
            .status(500)
            .json({ error: "Erro ao buscar resumo de artigos." });
        }

        result.articles = {
          total: rowArt?.total || 0,
          published: rowArt?.total_published || 0,
          unpublished: rowArt?.total_unpublished || 0,
        };

        // ---------- BLOCO 3: DOWNLOADS ----------
        const sqlDownloads = `
          SELECT
            COUNT(*) AS total_all_time,
            SUM(CASE WHEN date(downloaded_at) >= date('now', '-30 day') THEN 1 ELSE 0 END) AS last_30_days,
            SUM(CASE WHEN date(downloaded_at) >= date('now', '-7 day') THEN 1 ELSE 0 END) AS last_7_days,
            SUM(CASE WHEN date(downloaded_at) = date('now') THEN 1 ELSE 0 END) AS today
          FROM downloads
        `;

        db.get(sqlDownloads, [], (errDw, rowDw) => {
          if (errDw) {
            console.error(
              "[admin/overview] Erro ao buscar resumo de downloads:",
              errDw.message
            );
            return res
              .status(500)
              .json({ error: "Erro ao buscar resumo de downloads." });
          }

          result.downloads = {
            total_all_time: rowDw?.total_all_time || 0,
            last_30_days: rowDw?.last_30_days || 0,
            last_7_days: rowDw?.last_7_days || 0,
            today: rowDw?.today || 0,
          };

          // ---------- BLOCO 4: VIEWS ----------
          const sqlViews = `
            SELECT
              COUNT(*) AS total_all_time,
              SUM(CASE WHEN date(viewed_at) >= date('now', '-30 day') THEN 1 ELSE 0 END) AS last_30_days,
              SUM(CASE WHEN date(viewed_at) >= date('now', '-7 day') THEN 1 ELSE 0 END) AS last_7_days,
              SUM(CASE WHEN date(viewed_at) = date('now') THEN 1 ELSE 0 END) AS today
            FROM article_views
          `;

          db.get(sqlViews, [], (errVw, rowVw) => {
            if (errVw) {
              console.error(
                "[admin/overview] Erro ao buscar resumo de views:",
                errVw.message
              );
              return res
                .status(500)
                .json({ error: "Erro ao buscar resumo de views." });
            }

            result.views = {
              total_all_time: rowVw?.total_all_time || 0,
              last_30_days: rowVw?.last_30_days || 0,
              last_7_days: rowVw?.last_7_days || 0,
              today: rowVw?.today || 0,
            };

            // ---------- BLOCO 5: TOP SEGMENTOS DOWNLOADS ----------
            const sqlTopSegDownloads = `
              SELECT
                COALESCE(a.segment, 'Sem segmento') AS segmento,
                COUNT(*) AS total
              FROM downloads d
              LEFT JOIN pdfs p     ON d.pdf_id = p.id
              LEFT JOIN articles a ON p.article_id = a.id
              GROUP BY COALESCE(a.segment, 'Sem segmento')
              ORDER BY total DESC
              LIMIT 5
            `;

            db.all(sqlTopSegDownloads, [], (errTopDw, rowsTopDw) => {
              if (errTopDw) {
                console.error(
                  "[admin/overview] Erro ao buscar top segmentos de downloads:",
                  errTopDw.message
                );
                return res.status(500).json({
                  error: "Erro ao buscar top segmentos de downloads.",
                });
              }

              result.top_segments_downloads = rowsTopDw.map((r) => ({
                segment: r.segmento,
                total: r.total,
              }));

              // ---------- BLOCO 6: TOP SEGMENTOS VIEWS ----------
              const sqlTopSegViews = `
                SELECT
                  COALESCE(a.segment, 'Sem segmento') AS segmento,
                  COUNT(*) AS total
                FROM article_views v
                LEFT JOIN articles a ON v.article_id = a.id
                GROUP BY COALESCE(a.segment, 'Sem segmento')
                ORDER BY total DESC
                LIMIT 5
              `;

              db.all(sqlTopSegViews, [], (errTopVw, rowsTopVw) => {
                if (errTopVw) {
                  console.error(
                    "[admin/overview] Erro ao buscar top segmentos de views:",
                    errTopVw.message
                  );
                  return res.status(500).json({
                    error: "Erro ao buscar top segmentos de views.",
                  });
                }

                result.top_segments_views = rowsTopVw.map((r) => ({
                  segment: r.segmento,
                  total: r.total,
                }));

                // ---------- FINAL: RESPONDER ----------
                return res.json(result);
              });
            });
          });
        });
      });
    });
  });
});

/**
 * GET /admin/pdfs
 * Lista PDFs cadastrados para o painel admin
 * Query params:
 *   - q      → busca por nome do PDF ou título do artigo
 *   - limit  → default 50
 *   - offset → default 0
 */
router.get("/pdfs", authRequired, adminOnly, (req, res) => {
  const { q, limit: limitStr, offset: offsetStr } = req.query || {};

  const limit = parseInt(limitStr, 10) || 50;
  const offset = parseInt(offsetStr, 10) || 0;

  let sql = `
    SELECT
      p.id,
      p.filename,
      p.original_name,
      p.access_rule,
      p.created_at,
      p.article_id,
      a.title   AS article_title,
      a.segment AS segment
    FROM pdfs p
    LEFT JOIN articles a ON p.article_id = a.id
    WHERE 1=1
  `;
  const params = [];

  if (q && String(q).trim() !== "") {
    const like = `%${String(q).trim()}%`;
    sql += `
      AND (
        p.original_name LIKE ?
        OR a.title LIKE ?
      )
    `;
    params.push(like, like);
  }

  sql += `
    ORDER BY p.created_at DESC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("[admin/pdfs] Erro ao listar PDFs:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao listar PDFs para o admin." });
    }

    return res.json({
      limit,
      offset,
      total: rows.length,
      data: rows,
    });
  });
});

module.exports = router;
