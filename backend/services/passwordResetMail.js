// backend/services/passwordResetMail.js

/**
 * Monta o link de redefinição de senha e "envia" por e-mail.
 * Neste momento, apenas faz console.log para fins de desenvolvimento.
 *
 * Em produção, você pode trocar esse console.log por:
 * - chamada a um serviço de e-mail (Resend, SES, Mailgun etc.)
 * - integração com o próprio sistema de envio da DailyTechFin
 */

function buildResetUrl(token) {
  // Pode vir do .env
  // Ex: FRONTEND_BASE_URL=https://app.dailytechfin.com
  // ou PASSWORD_RESET_URL_BASE=https://app.dailytechfin.com/reset-password
  const baseFromEnv =
    process.env.PASSWORD_RESET_URL_BASE || process.env.FRONTEND_BASE_URL || "";

  if (!baseFromEnv) {
    // fallback genérico só pra dev
    return `https://example.com/reset-password?token=${token}`;
  }

  // remove barra final se tiver
  const base = baseFromEnv.replace(/\/$/, "");

  // se a base já tiver "?" (ex: .../reset-password?foo=bar), só concatena com &
  if (base.includes("?")) {
    return `${base}&token=${token}`;
  }

  // caso mais comum: https://app.../reset-password
  return `${base}?token=${token}`;
}

function sendPasswordResetEmail({ email, name, token }) {
  const url = buildResetUrl(token);

  // Aqui é onde você substitui por envio real no futuro
  console.log("=========================================");
  console.log("[PasswordReset] Enviar e-mail de reset de senha");
  console.log("Para :", email);
  if (name) console.log("Nome :", name);
  console.log("Link :", url);
  console.log("=========================================");
}

module.exports = {
  sendPasswordResetEmail,
};
