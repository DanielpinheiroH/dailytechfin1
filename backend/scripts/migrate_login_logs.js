// backend/scripts/migrate_login_logs.js
const { db } = require("../db/db");

const sql = `
  CREATE TABLE IF NOT EXISTS login_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    email_input TEXT,
    success INTEGER NOT NULL DEFAULT 0,
    ip TEXT,
    user_agent TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`;

db.run(sql, [], (err) => {
  if (err) {
    console.error("Erro ao criar tabela login_logs:", err.message);
  } else {
    console.log("✅ Tabela login_logs verificada/criada com sucesso.");
  }

  db.close((closeErr) => {
    if (closeErr) {
      console.error("Erro ao fechar o banco:", closeErr.message);
    }
    process.exit(0);
  });
});
