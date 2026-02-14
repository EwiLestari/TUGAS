const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "tugas2",
  password: "bajakbijaktohuk31",
  port: 5432,
});

module.exports = pool;
