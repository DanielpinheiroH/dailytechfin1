
const { db } = require("../db/db");

const sql = `
  CREATE TABLE IF NOT EXISTS password_resets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL, -- ISO string
    used_at TEXT,             -- quando o token foi usado
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`;

db.run(sql, [], (err) => {
  if (err) {
    console.error("Erro ao criar tabela password_resets:", err.message);
  } else {
    console.log("✅ Tabela password_resets verificada/criada com sucesso.");
  }

  db.close((closeErr) => {
    if (closeErr) {
      console.error("Erro ao fechar o banco:", closeErr.message);
    }
    process.exit(0);
  });
});
