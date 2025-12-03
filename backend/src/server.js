// backend/src/server.js
const express = require("express");
const cors = require("cors");
const { PORT } = require("../config/env");
const { initDb } = require("../db/db");
const authRouter = require("../routes/auth");
const articlesRouter = require("../routes/articles");

const app = express();

app.use(cors());
app.use(express.json());

// inicializa / cria tabelas
initDb();

// rota de status
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "API DailyTechFin rodando.",
  });
});

// rotas de autenticação
app.use("/auth", authRouter);

// rotas de artigos
app.use("/articles", articlesRouter);

app.listen(PORT, () => {
  console.log(`🚀 API rodando em http://localhost:${PORT}`);
});
