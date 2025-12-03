// backend/server.js
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { initDb } = require("./db");

dotenv.config();

const PORT = process.env.PORT || 4000;

const app = express();

app.use(cors());
app.use(express.json());

// Inicializa / cria tabelas
initDb();

// Rota de status (pra você testar se tá tudo ok)
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "API DailyTechFin rodando.",
  });
});

// Aqui depois a gente vai adicionar:
// app.use("/auth", authRoutes);
// app.use("/articles", articlesRoutes);
// app.use("/admin", adminRoutes);
// app.use("/downloads", downloadsRoutes);

app.listen(PORT, () => {
  console.log(`🚀 API rodando em http://localhost:${PORT}`);
});
