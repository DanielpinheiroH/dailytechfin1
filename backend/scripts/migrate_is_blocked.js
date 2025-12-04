// backend/scripts/migrate_is_blocked.js
const { db } = require("../db/db");

const sql = "ALTER TABLE users ADD COLUMN is_blocked INTEGER NOT NULL DEFAULT 0;";

db.run(sql, [], (err) => {
  if (err) {
    console.error("Erro ao alterar tabela users:", err.message);
  } else {
    console.log("✅ Coluna is_blocked adicionada com sucesso na tabela users.");
  }
  // Fecha a conexão
  db.close((closeErr) => {
    if (closeErr) {
      console.error("Erro ao fechar o banco:", closeErr.message);
    }
    process.exit(0);
  });
});
