const { Pool } = require("pg");
require("dotenv").config();

let config = {};

if (process.env.DATABASE_URL) {
  // Ex: para deploy em serviços que fornecem DATABASE_URL
  config = {
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === "true"
      ? { rejectUnauthorized: false }
      : false,
  };
} else {
  config = {
    host: process.env.PG_HOST || "localhost",
    port: process.env.PG_PORT ? Number(process.env.PG_PORT) : 5432,
    user: process.env.PG_USER || "postgres",
    password: process.env.PG_PASSWORD || "postgres",
    database: process.env.PG_DATABASE || "livraria_db",
  };
}

const pool = new Pool(config);

pool.on("error", (err) => {
  console.error("[Livraria][Postgres] Erro inesperado no pool", err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
