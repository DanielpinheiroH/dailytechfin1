// backend/routes/member.js
const express = require("express");
const { db } = require("../db/db");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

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
        return res
          .status(500)
          .json({ error: "Erro ao buscar resumo de downloads do membro." });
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
            error:
              "Erro ao buscar downloads por segmento do membro.",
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

module.exports = router;
