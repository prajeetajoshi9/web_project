const { Pool } = require("pg");
const dotenv = require("dotenv");

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});


if (process.env.NODE_ENV !== "test") {
  pool
    .connect()
    .then(() => console.log("PostgreSQL connected"))
    .catch((err) =>
      console.log("Database error:", err.message)
    );
}

module.exports = pool;