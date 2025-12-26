import { Pool } from "pg";

export const pool = new Pool({
  host: process.env.POSTGRES_HOST || process.env.DB_HOST || "localhost",
  port: Number(process.env.POSTGRES_PORT || process.env.DB_PORT) || 5432,
  database: process.env.POSTGRES_DB || process.env.DB_NAME || "king_of_pot",
  user: process.env.POSTGRES_USER || process.env.DB_USER || "abhinav",
  password:
    process.env.POSTGRES_PASSWORD || process.env.DB_PASSWORD || "abhinav",
});

pool.on("connect", () => {
  console.log("Postgres connected");
});

pool.on("error", (err) => {
  console.error("Postgres connection error:", err);
});
