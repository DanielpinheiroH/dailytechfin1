// backend/routes/metrics.js
const express = require("express");
const XLSX = require("xlsx");
const { db } = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

/**
 * Helper: monta cláusula WHERE e parâmetros
 * para filtrar métricas de downloads.
 *
 * Filtros aceitos via query string:
 *  - start_date (YYYY-MM-DD)
 *  - end_date   (YYYY-MM-DD)
 *  - segmento   (string exata de a.segment)
 *  - tipo_usuario: 'membro' | 'visitante' | 'todos'
 *  - pdf_id
 *  - artigo_id
 */
function buildDownloadsFilter(query) {
  const where = [];
  const params = [];

  if (query.start_date) {
    where.push("DATE(d.downloaded_at) >= DATE(?)");
    params.push(query.start_date);
  }

  if (query.end_date) {
    where.push("DATE(d.downloaded_at) <= DATE(?)");
    params.push(query.end_date);
  }

  if (query.segmento) {
    where.push("a.segment = ?");
    params.push(query.segmento);
  }

  if (query.tipo_usuario === "membro") {
    where.push("d.user_id IS NOT NULL");
  } else if (query.tipo_usuario === "visitante") {
    where.push("d.user_id IS NULL");
  }

  if (query.pdf_id) {
    where.push("d.pdf_id = ?");
    params.push(query.pdf_id);
  }

  if (query.artigo_id) {
    where.push("a.id = ?");
    params.push(query.artigo_id);
  }

  const whereClause = where.length ? " WHERE " + where.join(" AND ") : "";
  return { whereClause, params };
}

/**
 * Helper: monta cláusula WHERE e parâmetros
 * para filtrar métricas de views.
 *
 * Filtros aceitos via query string:
 *  - start_date (YYYY-MM-DD)
 *  - end_date   (YYYY-MM-DD)
 *  - segmento   (a.segment)
 *  - tipo_usuario: 'membro' | 'visitante' | 'todos'
 *  - artigo_id
 */
function buildViewsFilter(query) {
  const where = [];
  const params = [];

  if (query.start_date) {
    where.push("DATE(v.viewed_at) >= DATE(?)");
    params.push(query.start_date);
  }

  if (query.end_date) {
    where.push("DATE(v.viewed_at) <= DATE(?)");
    params.push(query.end_date);
  }

  if (query.segmento) {
    where.push("a.segment = ?");
    params.push(query.segmento);
  }

  if (query.tipo_usuario === "membro") {
    where.push("v.user_id IS NOT NULL");
  } else if (query.tipo_usuario === "visitante") {
    where.push("v.user_id IS NULL");
  }

  if (query.artigo_id) {
    where.push("a.id = ?");
    params.push(query.artigo_id);
  }

  const whereClause = where.length ? " WHERE " + where.join(" AND ") : "";
  return { whereClause, params };
}

/**
 * GET /metrics/downloads
 * Lista dados de downloads em JSON (para o painel),
 * com filtros opcionais.
 *
 * Query params:
 *  - start_date, end_date
 *  - segmento
 *  - tipo_usuario: 'membro' | 'visitante' | 'todos'
 *  - pdf_id
 *  - artigo_id
 *  - limit (default 500)
 *  - offset (default 0)
 */
router.get("/downloads", authRequired, adminOnly, (req, res) => {
  const { whereClause, params } = buildDownloadsFilter(req.query);
  const limit = parseInt(req.query.limit, 10) || 500;
  const offset = parseInt(req.query.offset, 10) || 0;

  const sql = `
    SELECT
      d.id,
      d.downloaded_at,
      d.ip,
      d.user_agent,
      u.email AS user_email,
      CASE WHEN d.user_id IS NULL THEN 'visitante' ELSE 'membro' END AS tipo_usuario,
      p.id AS pdf_id,
      p.original_name AS pdf_nome,
      a.id AS artigo_id,
      a.title AS artigo_titulo,
      a.segment AS segmento
    FROM downloads d
    LEFT JOIN users u    ON d.user_id = u.id
    LEFT JOIN pdfs p     ON d.pdf_id = p.id
    LEFT JOIN articles a ON p.article_id = a.id
    ${whereClause}
    ORDER BY d.downloaded_at DESC
    LIMIT ? OFFSET ?
  `;

  db.all(sql, [...params, limit, offset], (err, rows) => {
    if (err) {
      console.error("Erro ao buscar lista de downloads:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao buscar lista de downloads." });
    }

    return res.json({
      filters: {
        start_date: req.query.start_date || null,
        end_date: req.query.end_date || null,
        segmento: req.query.segmento || null,
        tipo_usuario: req.query.tipo_usuario || "todos",
        pdf_id: req.query.pdf_id || null,
        artigo_id: req.query.artigo_id || null,
      },
      limit,
      offset,
      total: rows.length,
      data: rows,
    });
  });
});

/**
 * GET /metrics/downloads/export
 * Exporta planilha XLSX com dados de downloads,
 * usando os mesmos filtros de /metrics/downloads.
 */
router.get("/downloads/export", authRequired, adminOnly, (req, res) => {
  const { whereClause, params } = buildDownloadsFilter(req.query);

  const sql = `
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
    LEFT JOIN users u    ON d.user_id = u.id
    LEFT JOIN pdfs p     ON d.pdf_id = p.id
    LEFT JOIN articles a ON p.article_id = a.id
    ${whereClause}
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

/**
 * GET /metrics/downloads/summary
 * Resumo geral para o dashboard:
 *  - total_downloads
 *  - total_membros
 *  - total_visitantes
 *  - downloads_por_segmento
 *  - top_pdfs (TOP 10)
 */
router.get("/downloads/summary", authRequired, adminOnly, (req, res) => {
  const { whereClause, params } = buildDownloadsFilter(req.query);

  const summary = {
    filters: {
      start_date: req.query.start_date || null,
      end_date: req.query.end_date || null,
      segmento: req.query.segmento || null,
      tipo_usuario: req.query.tipo_usuario || "todos",
      pdf_id: req.query.pdf_id || null,
      artigo_id: req.query.artigo_id || null,
    },
    resumo: null,
    por_segmento: [],
    top_pdfs: [],
  };

  db.serialize(() => {
    const sqlResumo = `
      SELECT
        COUNT(*) AS total_downloads,
        SUM(CASE WHEN d.user_id IS NULL THEN 1 ELSE 0 END) AS total_visitantes,
        SUM(CASE WHEN d.user_id IS NULL THEN 0 ELSE 1 END) AS total_membros
      FROM downloads d
      LEFT JOIN pdfs p     ON d.pdf_id = p.id
      LEFT JOIN articles a ON p.article_id = a.id
      ${whereClause}
    `;

    db.get(sqlResumo, params, (err, row) => {
      if (err) {
        console.error("Erro ao buscar resumo de downloads:", err.message);
        return res
          .status(500)
          .json({ error: "Erro ao buscar resumo de downloads." });
      }

      summary.resumo = {
        total_downloads: row?.total_downloads || 0,
        total_visitantes: row?.total_visitantes || 0,
        total_membros: row?.total_membros || 0,
      };

      const sqlSegmento = `
        SELECT
          COALESCE(a.segment, 'Sem segmento') AS segmento,
          COUNT(*) AS total
        FROM downloads d
        LEFT JOIN pdfs p     ON d.pdf_id = p.id
        LEFT JOIN articles a ON p.article_id = a.id
        ${whereClause}
        GROUP BY COALESCE(a.segment, 'Sem segmento')
        ORDER BY total DESC
      `;

      db.all(sqlSegmento, params, (err2, rowsSeg) => {
        if (err2) {
          console.error(
            "Erro ao buscar downloads por segmento:",
            err2.message
          );
          return res.status(500).json({
            error: "Erro ao buscar downloads por segmento.",
          });
        }

        summary.por_segmento = rowsSeg.map((r) => ({
          segmento: r.segmento,
          total: r.total,
        }));

        const sqlTopPdfs = `
          SELECT
            p.id AS pdf_id,
            p.original_name AS pdf_nome,
            COUNT(*) AS total
          FROM downloads d
          LEFT JOIN pdfs p     ON d.pdf_id = p.id
          LEFT JOIN articles a ON p.article_id = a.id
          ${whereClause}
          GROUP BY p.id, p.original_name
          ORDER BY total DESC
          LIMIT 10
        `;

        db.all(sqlTopPdfs, params, (err3, rowsPdf) => {
          if (err3) {
            console.error("Erro ao buscar top PDFs:", err3.message);
            return res
              .status(500)
              .json({ error: "Erro ao buscar top PDFs." });
          }

          summary.top_pdfs = rowsPdf.map((r) => ({
            pdf_id: r.pdf_id,
            pdf_nome: r.pdf_nome,
            total_downloads: r.total,
          }));

          return res.json(summary);
        });
      });
    });
  });
});

/**
 * ============================
 * MÉTRICAS DE VIEWS (ARTIGOS)
 * ============================
 */

/**
 * GET /metrics/views
 * Lista visualizações de artigos em JSON.
 *
 * Query params:
 *  - start_date, end_date
 *  - segmento
 *  - tipo_usuario: 'membro' | 'visitante' | 'todos'
 *  - artigo_id
 *  - limit (default 500)
 *  - offset (default 0)
 */
router.get("/views", authRequired, adminOnly, (req, res) => {
  const { whereClause, params } = buildViewsFilter(req.query);
  const limit = parseInt(req.query.limit, 10) || 500;
  const offset = parseInt(req.query.offset, 10) || 0;

  const sql = `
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
    LEFT JOIN users u    ON v.user_id = u.id
    LEFT JOIN articles a ON v.article_id = a.id
    ${whereClause}
    ORDER BY v.viewed_at DESC
    LIMIT ? OFFSET ?
  `;

  db.all(sql, [...params, limit, offset], (err, rows) => {
    if (err) {
      console.error("Erro ao buscar lista de views:", err.message);
      return res
        .status(500)
        .json({ error: "Erro ao buscar lista de views." });
    }

    return res.json({
      filters: {
        start_date: req.query.start_date || null,
        end_date: req.query.end_date || null,
        segmento: req.query.segmento || null,
        tipo_usuario: req.query.tipo_usuario || "todos",
        artigo_id: req.query.artigo_id || null,
      },
      limit,
      offset,
      total: rows.length,
      data: rows,
    });
  });
});

/**
 * GET /metrics/views/export
 * Exporta planilha XLSX com dados de visualizações de artigos.
 */
router.get("/views/export", authRequired, adminOnly, (req, res) => {
  const { whereClause, params } = buildViewsFilter(req.query);

  const sql = `
    SELECT
      v.id,
      v.viewed_at,
      v.ip,
      v.user_agent,
      u.email AS user_email,
      CASE WHEN v.user_id IS NULL THEN 'visitante' ELSE 'membro' END AS tipo_usuario,
      a.title AS artigo_titulo,
      a.segment AS segmento
    FROM article_views v
    LEFT JOIN users u    ON v.user_id = u.id
    LEFT JOIN articles a ON v.article_id = a.id
    ${whereClause}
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

/**
 * GET /metrics/views/summary
 * Resumo geral para dashboard:
 *  - total_views
 *  - total_membros
 *  - total_visitantes
 *  - views_por_segmento
 *  - top_artigos (TOP 10)
 */
router.get("/views/summary", authRequired, adminOnly, (req, res) => {
  const { whereClause, params } = buildViewsFilter(req.query);

  const summary = {
    filters: {
      start_date: req.query.start_date || null,
      end_date: req.query.end_date || null,
      segmento: req.query.segmento || null,
      tipo_usuario: req.query.tipo_usuario || "todos",
      artigo_id: req.query.artigo_id || null,
    },
    resumo: null,
    por_segmento: [],
    top_artigos: [],
  };

  db.serialize(() => {
    const sqlResumo = `
      SELECT
        COUNT(*) AS total_views,
        SUM(CASE WHEN v.user_id IS NULL THEN 1 ELSE 0 END) AS total_visitantes,
        SUM(CASE WHEN v.user_id IS NULL THEN 0 ELSE 1 END) AS total_membros
      FROM article_views v
      LEFT JOIN articles a ON v.article_id = a.id
      ${whereClause}
    `;

    db.get(sqlResumo, params, (err, row) => {
      if (err) {
        console.error("Erro ao buscar resumo de views:", err.message);
        return res
          .status(500)
          .json({ error: "Erro ao buscar resumo de views." });
      }

      summary.resumo = {
        total_views: row?.total_views || 0,
        total_visitantes: row?.total_visitantes || 0,
        total_membros: row?.total_membros || 0,
      };

      const sqlSegmento = `
        SELECT
          COALESCE(a.segment, 'Sem segmento') AS segmento,
          COUNT(*) AS total
        FROM article_views v
        LEFT JOIN articles a ON v.article_id = a.id
        ${whereClause}
        GROUP BY COALESCE(a.segment, 'Sem segmento')
        ORDER BY total DESC
      `;

      db.all(sqlSegmento, params, (err2, rowsSeg) => {
        if (err2) {
          console.error(
            "Erro ao buscar views por segmento:",
            err2.message
          );
          return res.status(500).json({
            error: "Erro ao buscar views por segmento.",
          });
        }

        summary.por_segmento = rowsSeg.map((r) => ({
          segmento: r.segmento,
          total: r.total,
        }));

        const sqlTopArtigos = `
          SELECT
            a.id AS artigo_id,
            a.title AS artigo_titulo,
            COUNT(*) AS total
          FROM article_views v
          LEFT JOIN articles a ON v.article_id = a.id
          ${whereClause}
          GROUP BY a.id, a.title
          ORDER BY total DESC
          LIMIT 10
        `;

        db.all(sqlTopArtigos, params, (err3, rowsArt) => {
          if (err3) {
            console.error("Erro ao buscar top artigos:", err3.message);
            return res
              .status(500)
              .json({ error: "Erro ao buscar top artigos." });
          }

          summary.top_artigos = rowsArt.map((r) => ({
            artigo_id: r.artigo_id,
            artigo_titulo: r.artigo_titulo,
            total_views: r.total,
          }));

          return res.json(summary);
        });
      });
    });
  });
});

module.exports = router;
