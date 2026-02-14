const express = require("express");
const pool = require("./db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const SECRET_KEY = "ewi_secret_key";

/* ================= REGISTER ================= */
app.post("/register", async (req, res) => {
  try {
    const { name, username, password } = req.body;

    if (!name || !username || !password) {
      return res.status(400).json({
        message: "Semua field wajib diisi"
      });
    }

    const checkUser = await pool.query(
      "SELECT * FROM users WHERE username=$1",
      [username]
    );

    if (checkUser.rows.length > 0) {
      return res.status(400).json({
        message: "Username sudah terdaftar"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO users(name, username, password) VALUES($1,$2,$3)",
      [name, username, hashedPassword]
    );

    res.status(201).json({
      message: "Register berhasil"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ================= LOGIN ================= */
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Username dan password wajib diisi"
      });
    }

    const user = await pool.query(
      "SELECT * FROM users WHERE username=$1",
      [username]
    );

    if (user.rows.length === 0) {
      return res.status(400).json({
        message: "User tidak ditemukan"
      });
    }

    const validPassword = await bcrypt.compare(
      password,
      user.rows[0].password
    );

    if (!validPassword) {
      return res.status(400).json({
        message: "Password salah"
      });
    }

    const token = jwt.sign(
      { id: user.rows[0].id },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login berhasil",
      token
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ================= CREATE MOVIE ================= */
app.post("/movie", async (req, res) => {
  try {
    const { title, genre, sinopsi, language } = req.body;

    if (!title || !genre || !sinopsi || !language) {
      return res.status(400).json({
        message: "Semua field movie wajib diisi"
      });
    }

    const checkMovie = await pool.query(
      "SELECT * FROM movie WHERE title=$1",
      [title]
    );

    if (checkMovie.rows.length > 0) {
      return res.status(400).json({
        message: "Title movie tersebut sudah ada"
      });
    }

    await pool.query(
      "INSERT INTO movie(title, genre, sinopsi, language) VALUES($1,$2,$3,$4)",
      [title, genre, sinopsi, language]
    );

    res.status(201).json({
      message: "Movie berhasil ditambahkan"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ================= GET MOVIE ================= */
app.get("/movie", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM movie");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ================= UPDATE MOVIE ================= */
app.put("/movie/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, genre, sinopsi, language } = req.body;

    if (!title || !genre || !sinopsi || !language) {
      return res.status(400).json({
        message: "Semua field wajib diisi"
      });
    }

    const result = await pool.query(
      "UPDATE movie SET title=$1, genre=$2, sinopsi=$3, language=$4 WHERE id=$5 RETURNING *",
      [title, genre, sinopsi, language, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Movie tidak ditemukan"
      });
    }

    res.json({
      message: "Movie berhasil diupdate",
      data: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ================= DELETE MOVIE ================= */
app.delete("/movie/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM movie WHERE id=$1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Movie tidak ditemukan"
      });
    }

    res.json({
      message: "Movie berhasil dihapus",
      data: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


app.listen(3000, () => {
  console.log("Server berjalan di port 3000");
});
