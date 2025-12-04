// backend/routes/metrics.js
const express = require("express");
const XLSX = require("xlsx");
const { db } = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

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

/* ========================================================================== */
/*                          MÉTRICAS DE DOWNLOADS                             */
/* ========================================================================== */

/**
 * GET /metrics/downloads
 *
 * Lista detalhada de downloads, com filtros.
 *
 * Query:
 *  - start (YYYY-MM-DD, opcional)
 *  - end   (YYYY-MM-DD, opcional)
 *  - segmento (string, opcional)
 *  - tipo_usuario: 'member' | 'visitor' (opcional)
 *  - article_id (opcional)
 *  - pdf_id (opcional)
 *  - limit (default 100)
 *  - offset (default 0)
 */
router.get("/downloads", authRequired, adminOnly, (req, res) => {
  const {
    start,
    end,
    segmento,
    tipo_usuario,
    article_id,
    pdf_id,
    limit: limitStr,
    offset: offsetStr,
  } = req.query || {};

  const limit = parseInt(limitStr, 10) || 100;
  const offset = parseInt(offsetStr, 10) || 0;

  let sql = `
    SELECT
      d.id,
      d.downloaded_at,
      d.ip,
      d.user_agent,
      u.email AS user_email,
      CASE WHEN d.user_id IS NULL THEN 'visitante' ELSE 'membro' END AS tipo_usuario,
      p.id AS pdf_id,
      p.original_name AS pdf_nome,
      p.access_rule,
      a.id AS artigo_id,
      a.title AS artigo_titulo,
      a.segment AS segmento
    FROM downloads d
    LEFT JOIN users u   ON d.user_id = u.id
    LEFT JOIN pdfs p    ON d.pdf_id = p.id
    LEFT JOIN articles a ON p.article_id = a.id
    WHERE 1=1
  `;

  const params = [];

  // filtros
  sql += buildDateFilter("d.downloaded_at", start, end, params);

  if (segmento && String(segmento).trim() !== "") {
    sql += " AND a.segment = ?";
    params.push(segmento.trim());
  }

  if (tipo_usuario === "member") {
    sql += " AND d.user_id IS NOT NULL";
  } else if (tipo_usuario === "visitor") {
    sql += " AND d.user_id IS NULL";
  }

  if (article_id) {
    sql += " AND a.id = ?";
    params.push(article_id);
  }

  if (pdf_id) {
    sql += " AND p.id = ?";
    params.push(pdf_id);
  }

  sql += `
    ORDER BY d.downloaded_at DESC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("[metrics] Erro ao buscar downloads:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao buscar métricas de downloads." });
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
 * GET /metrics/downloads/summary
 *
 * Resumo geral de downloads:
 *  - total_downloads
 *  - total_visitantes
 *  - total_membros
 *  - downloads_por_segmento (TOP 10)
 *  - top_pdfs (TOP 10)
 */
router.get("/downloads/summary", authRequired, adminOnly, (req, res) => {
  const { start, end } = req.query || {};

  const result = {
    total_downloads: 0,
    total_visitantes: 0,
    total_membros: 0,
    por_segmento: [],
    top_pdfs: [],
  };

  db.serialize(() => {
    // Bloco 1: contagem geral
    let sqlResumo = `
      SELECT
        COUNT(*) AS total_downloads,
        SUM(CASE WHEN d.user_id IS NULL THEN 1 ELSE 0 END) AS total_visitantes,
        SUM(CASE WHEN d.user_id IS NOT NULL THEN 1 ELSE 0 END) AS total_membros
      FROM downloads d
      LEFT JOIN pdfs p    ON d.pdf_id = p.id
      LEFT JOIN articles a ON p.article_id = a.id
      WHERE 1=1
    `;
    const paramsResumo = [];

    sqlResumo += buildDateFilter("d.downloaded_at", start, end, paramsResumo);

    db.get(sqlResumo, paramsResumo, (errResumo, rowResumo) => {
      if (errResumo) {
        console.error(
          "[metrics] Erro ao buscar resumo de downloads:",
          errResumo.message
        );
        return res
          .status(500)
          .json({ error: "Erro ao buscar resumo de downloads." });
      }

      result.total_downloads = rowResumo?.total_downloads || 0;
      result.total_visitantes = rowResumo?.total_visitantes || 0;
      result.total_membros = rowResumo?.total_membros || 0;

      // Bloco 2: por segmento
      let sqlSegmento = `
        SELECT
          COALESCE(a.segment, 'Sem segmento') AS segmento,
          COUNT(*) AS total
        FROM downloads d
        LEFT JOIN pdfs p    ON d.pdf_id = p.id
        LEFT JOIN articles a ON p.article_id = a.id
        WHERE 1=1
      `;
      const paramsSeg = [];
      sqlSegmento += buildDateFilter("d.downloaded_at", start, end, paramsSeg);
      sqlSegmento += `
        GROUP BY COALESCE(a.segment, 'Sem segmento')
        ORDER BY total DESC
        LIMIT 10
      `;

      db.all(sqlSegmento, paramsSeg, (errSeg, rowsSeg) => {
        if (errSeg) {
          console.error(
            "[metrics] Erro ao buscar downloads por segmento:",
            errSeg.message
          );
          return res.status(500).json({
            error: "Erro ao buscar downloads por segmento.",
          });
        }

        result.por_segmento = rowsSeg.map((r) => ({
          segmento: r.segmento,
          total: r.total,
        }));

        // Bloco 3: top PDFs
        let sqlTopPdfs = `
          SELECT
            p.id AS pdf_id,
            p.original_name AS pdf_nome,
            COUNT(*) AS total
          FROM downloads d
          LEFT JOIN pdfs p ON d.pdf_id = p.id
          WHERE 1=1
        `;
        const paramsTop = [];
        sqlTopPdfs += buildDateFilter(
          "d.downloaded_at",
          start,
          end,
          paramsTop
        );
        sqlTopPdfs += `
          GROUP BY p.id, p.original_name
          ORDER BY total DESC
          LIMIT 10
        `;

        db.all(sqlTopPdfs, paramsTop, (errTop, rowsTop) => {
          if (errTop) {
            console.error(
              "[metrics] Erro ao buscar top PDFs:",
              errTop.message
            );
            return res.status(500).json({
              error: "Erro ao buscar top PDFs.",
            });
          }

          result.top_pdfs = rowsTop.map((r) => ({
            pdf_id: r.pdf_id,
            pdf_nome: r.pdf_nome,
            total: r.total,
          }));

          return res.json(result);
        });
      });
    });
  });
});

/**
 * GET /metrics/downloads/export
 * Exporta planilha XLSX com dados de downloads
 *
 * Query:
 *  - start (YYYY-MM-DD, opcional)
 *  - end   (YYYY-MM-DD, opcional)
 */
router.get("/downloads/export", authRequired, adminOnly, (req, res) => {
  const { start, end } = req.query || {};

  let sql = `
    SELECT
      d.id,
      d.downloaded_at,
      d.ip,
      d.user_agent,
      u.email AS user_email,
      CASE WHEN d.user_id IS NULL THEN 'visitante' ELSE 'membro' END AS tipo_usuario,
      p.original_name AS pdf_nome,
      a.title AS artigo_titulo,
      a.segment AS segmento
    FROM downloads d
    LEFT JOIN users u   ON d.user_id = u.id
    LEFT JOIN pdfs p    ON d.pdf_id = p.id
    LEFT JOIN articles a ON p.article_id = a.id
    WHERE 1=1
  `;
  const params = [];

  sql += buildDateFilter("d.downloaded_at", start, end, params);

  sql += `
    ORDER BY d.downloaded_at DESC
  `;

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("Erro ao buscar métricas de downloads:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao buscar métricas de downloads." });
    }

    const sheetData = rows.map((r) => ({
      ID: r.id,
      TipoUsuario: r.tipo_usuario,
      Email: r.user_email || "",
      Artigo: r.artigo_titulo || "",
      Segmento: r.segmento || "",
      PDF: r.pdf_nome || "",
      IP: r.ip || "",
      UserAgent: r.user_agent || "",
      DataHora: r.downloaded_at || "",
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Downloads");

    const buffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    });

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="downloads_dailytechfin.xlsx"'
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    return res.send(buffer);
  });
});

/* ========================================================================== */
/*                           MÉTRICAS DE VIEWS                                */
/* ========================================================================== */

/**
 * GET /metrics/views
 *
 * Lista visualizações de artigos.
 *
 * Query:
 *  - start (YYYY-MM-DD, opcional)
 *  - end   (YYYY-MM-DD, opcional)
 *  - segmento (string, opcional)
 *  - tipo_usuario: 'member' | 'visitor' (opcional)
 *  - article_id (opcional)
 *  - limit (default 100)
 *  - offset (default 0)
 */
router.get("/views", authRequired, adminOnly, (req, res) => {
  const {
    start,
    end,
    segmento,
    tipo_usuario,
    article_id,
    limit: limitStr,
    offset: offsetStr,
  } = req.query || {};

  const limit = parseInt(limitStr, 10) || 100;
  const offset = parseInt(offsetStr, 10) || 0;

  let sql = `
    SELECT
      v.id,
      v.viewed_at,
      v.ip,
      v.user_agent,
      u.email AS user_email,
      CASE WHEN v.user_id IS NULL THEN 'visitante' ELSE 'membro' END AS tipo_usuario,
      a.id AS artigo_id,
      a.title AS artigo_titulo,
      a.segment AS segmento
    FROM article_views v
    LEFT JOIN users u   ON v.user_id = u.id
    LEFT JOIN articles a ON v.article_id = a.id
    WHERE 1=1
  `;
  const params = [];

  sql += buildDateFilter("v.viewed_at", start, end, params);

  if (segmento && String(segmento).trim() !== "") {
    sql += " AND a.segment = ?";
    params.push(segmento.trim());
  }

  if (tipo_usuario === "member") {
    sql += " AND v.user_id IS NOT NULL";
  } else if (tipo_usuario === "visitor") {
    sql += " AND v.user_id IS NULL";
  }

  if (article_id) {
    sql += " AND a.id = ?";
    params.push(article_id);
  }

  sql += `
    ORDER BY v.viewed_at DESC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("[metrics] Erro ao buscar views:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao buscar métricas de views." });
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
 * GET /metrics/views/summary
 *
 * Resumo geral de views:
 *  - total_views
 *  - total_visitantes
 *  - total_membros
 *  - views_por_segmento (TOP 10)
 *  - top_artigos (TOP 10)
 */
router.get("/views/summary", authRequired, adminOnly, (req, res) => {
  const { start, end } = req.query || {};

  const result = {
    total_views: 0,
    total_visitantes: 0,
    total_membros: 0,
    por_segmento: [],
    top_artigos: [],
  };

  db.serialize(() => {
    // Bloco 1: contagem geral
    let sqlResumo = `
      SELECT
        COUNT(*) AS total_views,
        SUM(CASE WHEN v.user_id IS NULL THEN 1 ELSE 0 END) AS total_visitantes,
        SUM(CASE WHEN v.user_id IS NOT NULL THEN 1 ELSE 0 END) AS total_membros
      FROM article_views v
      LEFT JOIN articles a ON v.article_id = a.id
      WHERE 1=1
    `;
    const paramsResumo = [];
    sqlResumo += buildDateFilter("v.viewed_at", start, end, paramsResumo);

    db.get(sqlResumo, paramsResumo, (errResumo, rowResumo) => {
      if (errResumo) {
        console.error(
          "[metrics] Erro ao buscar resumo de views:",
          errResumo.message
        );
        return res
          .status(500)
          .json({ error: "Erro ao buscar resumo de views." });
      }

      result.total_views = rowResumo?.total_views || 0;
      result.total_visitantes = rowResumo?.total_visitantes || 0;
      result.total_membros = rowResumo?.total_membros || 0;

      // Bloco 2: por segmento
      let sqlSegmento = `
        SELECT
          COALESCE(a.segment, 'Sem segmento') AS segmento,
          COUNT(*) AS total
        FROM article_views v
        LEFT JOIN articles a ON v.article_id = a.id
        WHERE 1=1
      `;
      const paramsSeg = [];
      sqlSegmento += buildDateFilter("v.viewed_at", start, end, paramsSeg);
      sqlSegmento += `
        GROUP BY COALESCE(a.segment, 'Sem segmento')
        ORDER BY total DESC
        LIMIT 10
      `;

      db.all(sqlSegmento, paramsSeg, (errSeg, rowsSeg) => {
        if (errSeg) {
          console.error(
            "[metrics] Erro ao buscar views por segmento:",
            errSeg.message
          );
          return res.status(500).json({
            error: "Erro ao buscar views por segmento.",
          });
        }

        result.por_segmento = rowsSeg.map((r) => ({
          segmento: r.segmento,
          total: r.total,
        }));

        // Bloco 3: top artigos
        let sqlTopArtigos = `
          SELECT
            a.id AS artigo_id,
            a.title AS artigo_titulo,
            COUNT(*) AS total
          FROM article_views v
          LEFT JOIN articles a ON v.article_id = a.id
          WHERE 1=1
        `;
        const paramsTop = [];
        sqlTopArtigos += buildDateFilter("v.viewed_at", start, end, paramsTop);
        sqlTopArtigos += `
          GROUP BY a.id, a.title
          ORDER BY total DESC
          LIMIT 10
        `;

        db.all(sqlTopArtigos, paramsTop, (errTop, rowsTop) => {
          if (errTop) {
            console.error(
              "[metrics] Erro ao buscar top artigos:",
              errTop.message
            );
            return res.status(500).json({
              error: "Erro ao buscar top artigos.",
            });
          }

          result.top_artigos = rowsTop.map((r) => ({
            artigo_id: r.artigo_id,
            artigo_titulo: r.artigo_titulo,
            total: r.total,
          }));

          return res.json(result);
        });
      });
    });
  });
});

/**
 * GET /metrics/views/export
 *
 * Exporta XLSX com visualizações de artigos.
 *
 * Query:
 *  - start (YYYY-MM-DD, opcional)
 *  - end   (YYYY-MM-DD, opcional)
 */
router.get("/views/export", authRequired, adminOnly, (req, res) => {
  const { start, end } = req.query || {};

  let sql = `
    SELECT
      v.id,
      v.viewed_at,
      v.ip,
      v.user_agent,
      u.email AS user_email,
      CASE WHEN v.user_id IS NULL THEN 'visitante' ELSE 'membro' END AS tipo_usuario,
      a.id AS artigo_id,
      a.title AS artigo_titulo,
      a.segment AS segmento
    FROM article_views v
    LEFT JOIN users u   ON v.user_id = u.id
    LEFT JOIN articles a ON v.article_id = a.id
    WHERE 1=1
  `;
  const params = [];

  sql += buildDateFilter("v.viewed_at", start, end, params);

  sql += `
    ORDER BY v.viewed_at DESC
  `;

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("Erro ao buscar métricas de views:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao buscar métricas de views." });
    }

    const sheetData = rows.map((r) => ({
      ID: r.id,
      TipoUsuario: r.tipo_usuario,
      Email: r.user_email || "",
      Artigo: r.artigo_titulo || "",
      Segmento: r.segmento || "",
      IP: r.ip || "",
      UserAgent: r.user_agent || "",
      DataHora: r.viewed_at || "",
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Views");

    const buffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    });

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="views_dailytechfin.xlsx"'
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    return res.send(buffer);
  });
});

module.exports = router;
