// backend/db/db.js
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const DB_PATH =
  process.env.DB_PATH || path.join(__dirname, "..", "dailytechfin.db");

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error("❌ Erro ao conectar no SQLite:", err.message);
  } else {
    console.log("✅ Conectado ao banco SQLite em", DB_PATH);
  }
});

function initDb() {
  db.serialize(() => {
    // -----------------------------------------------------------------------
    // USERS
    // -----------------------------------------------------------------------
    db.run(
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'member', -- 'member' ou 'admin'
        is_blocked INTEGER NOT NULL DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );`
    );

    // MIGRAÇÃO: adicionar coluna is_blocked se o banco for antigo
    db.run(
      `ALTER TABLE users ADD COLUMN is_blocked INTEGER NOT NULL DEFAULT 0`,
      (err) => {
        if (err && !/duplicate column name/i.test(err.message)) {
          console.error(
            "⚠️ Erro ao adicionar coluna is_blocked em users:",
            err.message
          );
        }
      }
    );

    // -----------------------------------------------------------------------
    // SESSIONS
    // -----------------------------------------------------------------------
    db.run(
      `CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        ip TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      );`
    );

    // -----------------------------------------------------------------------
    // ARTICLES
    // -----------------------------------------------------------------------
    db.run(
      `CREATE TABLE IF NOT EXISTS articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE,
        segment TEXT,
        content TEXT,
        is_published INTEGER DEFAULT 0,
        access_rule TEXT NOT NULL DEFAULT 'free', -- 'free' | 'signup' | 'member'
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT
      );`
    );

    // MIGRAÇÃO: adicionar coluna access_rule em bancos antigos
    db.run(
      `ALTER TABLE articles ADD COLUMN access_rule TEXT NOT NULL DEFAULT 'free'`,
      (err) => {
        if (err && !/duplicate column name/i.test(err.message)) {
          console.error(
            "⚠️ Erro ao adicionar coluna access_rule em articles:",
            err.message
          );
        }
      }
    );

    // -----------------------------------------------------------------------
    // PDFS
    // -----------------------------------------------------------------------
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

    // -----------------------------------------------------------------------
    // DOWNLOADS
    // -----------------------------------------------------------------------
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

    // -----------------------------------------------------------------------
    // ACTIVITIES
    // -----------------------------------------------------------------------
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

    // -----------------------------------------------------------------------
    // CONTACTS
    // -----------------------------------------------------------------------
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

    // -----------------------------------------------------------------------
    // ARTICLE_VIEWS
    // -----------------------------------------------------------------------
    db.run(
      `CREATE TABLE IF NOT EXISTS article_views (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        article_id INTEGER NOT NULL,
        user_id INTEGER,
        ip TEXT,
        user_agent TEXT,
        viewed_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(article_id) REFERENCES articles(id),
        FOREIGN KEY(user_id) REFERENCES users(id)
      );`
    );

    console.log("✅ Tabelas verificadas/criadas (com migrations).");
  });
}

module.exports = {
  db,
  initDb,
};
