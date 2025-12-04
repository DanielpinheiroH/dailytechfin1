// backend/services/convertkit.js
const axios = require("axios");

// Config via variáveis de ambiente (.env)
const API_BASE_URL =
  process.env.CONVERTKIT_API_BASE_URL || "https://api.convertkit.com/v3";
const API_KEY = process.env.CONVERTKIT_API_KEY || "";
const FORM_ID = process.env.CONVERTKIT_FORM_ID || ""; // formulário padrão para cadastro
const DOWNLOAD_TAG_ID = process.env.CONVERTKIT_DOWNLOAD_TAG_ID || ""; // tag padrão para download

function hasApiKey() {
  return !!API_KEY;
}

// Helper para logar sem quebrar a aplicação
function logConvertKitError(context, err) {
  const msg =
    (err && err.response && JSON.stringify(err.response.data)) ||
    err.message ||
    String(err);
  console.error(`[ConvertKit] Erro em ${context}:`, msg);
}

/**
 * Inscreve um e-mail no formulário padrão após registro.
 * Não bloqueia o fluxo se falhar.
 */
async function subscribeOnRegister({ email, name }) {
  if (!hasApiKey() || !FORM_ID || !email) {
    return;
  }

  try {
    await axios.post(`${API_BASE_URL}/forms/${FORM_ID}/subscribe`, {
      api_key: API_KEY,
      email,
      first_name: name || undefined,
    });
  } catch (err) {
    logConvertKitError("subscribeOnRegister", err);
  }
}

/**
 * Marca um inscrito com tag de “download de PDF”.
 * Pode enviar campos extras como pdf, artigo, segmento.
 */
async function tagDownload({ email, pdfName, articleTitle, segment }) {
  if (!hasApiKey() || !DOWNLOAD_TAG_ID || !email) {
    return;
  }

  try {
    await axios.post(`${API_BASE_URL}/tags/${DOWNLOAD_TAG_ID}/subscribe`, {
      api_key: API_KEY,
      email,
      fields: {
        last_pdf_download: pdfName || "",
        last_article_title: articleTitle || "",
        last_segment: segment || "",
      },
    });
  } catch (err) {
    logConvertKitError("tagDownload", err);
  }
}

module.exports = {
  subscribeOnRegister,
  tagDownload,
};
