
const express = require("express");
const cors = require("cors");

const { PORT } = require("../config/env");
const { initDb } = require("../db/db");


const authRouter = require("../routes/auth");
const articlesRouter = require("../routes/articles");
const pdfsRouter = require("../routes/pdfs");
const metricsRouter = require("../routes/metrics");
const usersRoutes = require("../routes/users");
const memberRoutes = require("../routes/member");
const adminRoutes = require("../routes/admin");


const app = express();

app.use(cors());
app.use(express.json());


initDb();


app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "API DailyTechFin rodando.",
  });
});


app.use("/auth", authRouter);

app.use("/articles", articlesRouter);

app.use("/pdfs", pdfsRouter);

app.use("/metrics", metricsRouter);

app.use("/users", usersRoutes);

app.use("/member", memberRoutes);

app.use("/admin", adminRoutes);

app.listen(PORT, () => {
  console.log(`🚀 API rodando em http://localhost:${PORT}`);
});
