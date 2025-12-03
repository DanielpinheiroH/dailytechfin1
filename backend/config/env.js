// backend/config/env.js
const dotenv = require("dotenv");

dotenv.config();

const ENV = {
  PORT: process.env.PORT || 4000,
  DB_PATH: process.env.DB_PATH || "./dailytechfin.db",
  JWT_SECRET: process.env.JWT_SECRET || "trocar_essa_senha_em_producao",
};

module.exports = ENV;
