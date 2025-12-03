// backend/db.js
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const DB_PATH = process.env.DB_PATH || "./dailytechfin.db";

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error("❌ Erro ao conectar no SQLite:", err.message);
  } else {
    console.log("✅ Conectado ao banco SQLite em", DB_PATH);
  }
});

function initDb() {
  // Usuários (membros + admin)
  db.run(
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member', -- 'member' ou 'admin'
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );`
  );

  // Sessões (se quiser rastrear)
  db.run(
    `CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      ip TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );`
  );

  // Artigos
  db.run(
    `CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE,
      segment TEXT,
      content TEXT,
      is_published INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT
    );`
  );

  // PDFs
  db.run(
    `CREATE TABLE IF NOT EXISTS pdfs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER,
      filename TEXT NOT NULL,         -- nome do arquivo salvo no servidor
      original_name TEXT,             -- nome original do upload
      access_rule TEXT NOT NULL DEFAULT 'members', -- 'free' | 'register' | 'members'
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(article_id) REFERENCES articles(id)
    );`
  );

  // Logs de downloads (tracking completo)
  db.run(
    `CREATE TABLE IF NOT EXISTS downloads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pdf_id INTEGER NOT NULL,
      user_id INTEGER,
      ip TEXT,
      user_agent TEXT,
      downloaded_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(pdf_id) REFERENCES pdfs(id),
      FOREIGN KEY(user_id) REFERENCES users(id)
    );`
  );

  // Atividades gerais
  db.run(
    `CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT,          -- ex: 'login', 'download', 'view'
      metadata TEXT,      -- JSON com detalhes
      ip TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );`
  );

  // Contatos coletados
  db.run(
    `CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT,
      source TEXT,        -- de onde veio (form, popup, etc)
      metadata TEXT,      -- JSON
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );`
  );

  console.log("✅ Tabelas verificadas/criadas.");
}

module.exports = {
  db,
  initDb,
};
