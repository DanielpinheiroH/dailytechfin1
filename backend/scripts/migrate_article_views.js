
const { db } = require("../db/db");

const sql = `
  CREATE TABLE IF NOT EXISTS article_views (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER NOT NULL,
    user_id INTEGER,
    ip TEXT,
    user_agent TEXT,
    viewed_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`;

db.run(sql, [], (err) => {
  if (err) {
    console.error("Erro ao criar tabela article_views:", err.message);
  } else {
    console.log("✅ Tabela article_views verificada/criada com sucesso.");
  }

  db.close((closeErr) => {
    if (closeErr) {
      console.error("Erro ao fechar o banco:", closeErr.message);
    }
    process.exit(0);
  });
});
