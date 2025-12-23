import { Pool } from "pg";

export const pool = new Pool({
  host: process.env.POSTGRES_HOST || "localhost",
  port: Number(process.env.POSTGRES_PORT) || 5432,
  database: process.env.POSTGRES_DB || "king_of_pot",
  user: process.env.POSTGRES_USER || "postgres",
  password: process.env.POSTGRES_PASSWORD || "Gaurang123",
});

pool.on('connect', () => {
  console.log("Postgres connected");
});

pool.on('error', (err) => {
  console.error("Postgres connection error:", err);
});