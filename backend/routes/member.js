// backend/routes/member.js
const express = require("express");
const { db } = require("../db/db");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

/**
 * Helper de filtro de data (start/end em YYYY-MM-DD)
 */
function buildDateFilter(column, start, end, params) {
  let clause = "";
  if (start) {
    clause += ` AND date(${column}) >= date(?)`;
    params.push(start);
  }
  if (end) {
    clause += ` AND date(${column}) <= date(?)`;
    params.push(end);
  }
  return clause;
}

/**
 * GET /member/downloads
 * Lista os downloads do usuário logado.
 *
 * Query params opcionais:
 *  - limit (default 100)
 *  - offset (default 0)
 */
router.get("/downloads", authRequired, (req, res) => {
  const userId = req.user.id;

  const limit = parseInt(req.query.limit, 10) || 100;
  const offset = parseInt(req.query.offset, 10) || 0;

  const sql = `
    SELECT
      d.id,
      d.downloaded_at,
      p.id AS pdf_id,
      p.original_name AS pdf_nome,
      a.id AS artigo_id,
      a.title AS artigo_titulo,
      a.segment AS segmento
    FROM downloads d
    LEFT JOIN pdfs p     ON d.pdf_id = p.id
    LEFT JOIN articles a ON p.article_id = a.id
    WHERE d.user_id = ?
    ORDER BY d.downloaded_at DESC
    LIMIT ? OFFSET ?
  `;

  db.all(sql, [userId, limit, offset], (err, rows) => {
    if (err) {
      console.error("Erro ao listar downloads do membro:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao listar downloads do membro." });
    }

    return res.json({
      user_id: userId,
      limit,
      offset,
      total: rows.length,
      data: rows,
    });
  });
});

/**
 * GET /member/pdfs
 * Biblioteca de PDFs disponíveis para o usuário logado.
 *
 * Query params opcionais:
 *  - q       → busca por nome do PDF ou título do artigo
 *  - segment → filtra por segmento
 *  - limit   → default 100
 *  - offset  → default 0
 */
router.get("/pdfs", authRequired, (req, res) => {
  const { q, segment, limit: limitStr, offset: offsetStr } = req.query || {};

  const limit = parseInt(limitStr, 10) || 100;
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

  if (segment && String(segment).trim() !== "") {
    sql += " AND a.segment = ?";
    params.push(String(segment).trim());
  }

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
      console.error("[member/pdfs] Erro ao listar PDFs de membro:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao listar PDFs do membro." });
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
 * GET /member/stats
 * Estatísticas pessoais do usuário logado:
 *  - total_downloads
 *  - total_pdfs_diferentes
 *  - ultima_data_download
 *  - downloads_por_segmento
 */
router.get("/stats", authRequired, (req, res) => {
  const userId = req.user.id;

  const stats = {
    user_id: userId,
    resumo: null,
    por_segmento: [],
  };

  db.serialize(() => {
    const sqlResumo = `
      SELECT
        COUNT(*) AS total_downloads,
        COUNT(DISTINCT d.pdf_id) AS total_pdfs_diferentes,
        MAX(d.downloaded_at) AS ultima_data_download
      FROM downloads d
      WHERE d.user_id = ?
    `;

    db.get(sqlResumo, [userId], (err, row) => {
      if (err) {
        console.error(
          "Erro ao buscar resumo de downloads do membro:",
          err.message
        );
        return res.status(500).json({
          error: "Erro ao buscar resumo de downloads do membro.",
        });
      }

      stats.resumo = {
        total_downloads: row?.total_downloads || 0,
        total_pdfs_diferentes: row?.total_pdfs_diferentes || 0,
        ultima_data_download: row?.ultima_data_download || null,
      };

      const sqlSegmento = `
        SELECT
          COALESCE(a.segment, 'Sem segmento') AS segmento,
          COUNT(*) AS total
        FROM downloads d
        LEFT JOIN pdfs p     ON d.pdf_id = p.id
        LEFT JOIN articles a ON p.article_id = a.id
        WHERE d.user_id = ?
        GROUP BY COALESCE(a.segment, 'Sem segmento')
        ORDER BY total DESC
      `;

      db.all(sqlSegmento, [userId], (err2, rowsSeg) => {
        if (err2) {
          console.error(
            "Erro ao buscar downloads por segmento do membro:",
            err2.message
          );
          return res.status(500).json({
            error: "Erro ao buscar downloads por segmento do membro.",
          });
        }

        stats.por_segmento = rowsSeg.map((r) => ({
          segmento: r.segmento,
          total: r.total,
        }));

        return res.json(stats);
      });
    });
  });
});

/**
 * GET /member/views
 * Histórico de visualizações de artigos do usuário logado.
 *
 * Query params:
 *  - start (YYYY-MM-DD, opcional)
 *  - end   (YYYY-MM-DD, opcional)
 *  - limit (default 50)
 *  - offset (default 0)
 */
router.get("/views", authRequired, (req, res) => {
  const userId = req.user.id;

  const { start, end, limit: limitStr, offset: offsetStr } = req.query || {};
  const limit = parseInt(limitStr, 10) || 50;
  const offset = parseInt(offsetStr, 10) || 0;

  let sql = `
    SELECT
      v.id,
      v.viewed_at,
      a.id AS artigo_id,
      a.title AS artigo_titulo,
      a.segment AS segmento
    FROM article_views v
    LEFT JOIN articles a ON v.article_id = a.id
    WHERE v.user_id = ?
  `;
  const params = [userId];

  sql += buildDateFilter("v.viewed_at", start, end, params);

  sql += `
    ORDER BY v.viewed_at DESC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("[member] Erro ao listar views do usuário:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao buscar views do usuário." });
    }

    return res.json({
      user_id: userId,
      limit,
      offset,
      total: rows.length,
      data: rows,
    });
  });
});

/**
 * GET /member/summary
 *
 * Resumo pessoal do usuário:
 *  - downloads: total, últimos 30 dias, 7 dias, hoje
 *  - views: total, últimos 30 dias, 7 dias, hoje
 */
router.get("/summary", authRequired, (req, res) => {
  const userId = req.user.id;

  const result = {
    user_id: userId,
    downloads: null,
    views: null,
  };

  db.serialize(() => {
    // Downloads do usuário
    const sqlDownloads = `
      SELECT
        COUNT(*) AS total_all_time,
        SUM(CASE WHEN date(downloaded_at) >= date('now', '-30 day') THEN 1 ELSE 0 END) AS last_30_days,
        SUM(CASE WHEN date(downloaded_at) >= date('now', '-7 day') THEN 1 ELSE 0 END) AS last_7_days,
        SUM(CASE WHEN date(downloaded_at) = date('now') THEN 1 ELSE 0 END) AS today
      FROM downloads
      WHERE user_id = ?
    `;

    db.get(sqlDownloads, [userId], (errDw, rowDw) => {
      if (errDw) {
        console.error(
          "[member] Erro ao buscar resumo de downloads do usuário:",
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

      // Views do usuário
      const sqlViews = `
        SELECT
          COUNT(*) AS total_all_time,
          SUM(CASE WHEN date(viewed_at) >= date('now', '-30 day') THEN 1 ELSE 0 END) AS last_30_days,
          SUM(CASE WHEN date(viewed_at) >= date('now', '-7 day') THEN 1 ELSE 0 END) AS last_7_days,
          SUM(CASE WHEN date(viewed_at) = date('now') THEN 1 ELSE 0 END) AS today
        FROM article_views
        WHERE user_id = ?
      `;

      db.get(sqlViews, [userId], (errVw, rowVw) => {
        if (errVw) {
          console.error(
            "[member] Erro ao buscar resumo de views do usuário:",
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

        return res.json(result);
      });
    });
  });
});

module.exports = router;
