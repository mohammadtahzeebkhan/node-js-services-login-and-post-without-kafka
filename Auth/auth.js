const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");   // ✅ MySQL connection pool import
require("dotenv").config();

const router = express.Router();
const SECRET = process.env.JWT_SECRET;

// ================= Register =================
router.post("/register", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ error: "Username & password required" });

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await db.execute(
      "INSERT INTO users (username, password) VALUES (?, ?)",
      [username, hashedPassword]
    );
    res.json({ message: "User registered successfully" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "Username already exists" });
    }
    res.status(500).json({ error: err.message });
  }
});

// ================= Login =================
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const [rows] = await db.execute(
      "SELECT * FROM users WHERE username = ?",
      [username]
    );

    if (rows.length === 0)
      return res.status(400).json({ error: "User not found" });

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "1h" });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= Verify =================
router.post("/verify", async (req, res) => {
  try {
    const { token } = req.body;
    console.log("/verify--", token);

    if (!token) return res.status(400).json({ message: "Token required" });

    jwt.verify(token, SECRET, async (err, decoded) => {
      if (err) return res.status(401).json({ message: "Invalid token" });

      // DB check
      const [rows] = await db.query(
        "SELECT id, username FROM users WHERE id = ?",
        [decoded.id]
      );

      if (!rows.length) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        valid: true,
        userId: decoded.id,
        username: rows[0].username
      });
    });
  } catch (error) {
    console.error("Verify error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ================= Middleware =================
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Token required" });

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user; // decoded payload { id }
    next();
  });
}

// ================= User Detail =================
router.get("/user/:id", verifyToken, async (req, res) => {
  try {
    const userIdFromToken = req.user.id;         // JWT से id
    const userIdFromParams = parseInt(req.params.id);

    // केवल self-access allow
    if (userIdFromToken !== userIdFromParams) {
      return res.status(403).json({ message: "Not allowed" });
    }

    // DB से check
    const [rows] = await db.query(
      "SELECT id, username FROM users WHERE id = ?",
      [userIdFromParams]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(rows[0]); // केवल अपनी details return होंगी
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
