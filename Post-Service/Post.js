// postService.js
const express = require("express");
const axios = require("axios");
const pool = require("./db"); // MySQL connection pool

const router = express.Router();

// ===== Helper Functions =====
async function verifyToken(token) {
  console.log("verifyToken",token)
  try {
    const res = await axios.post("http://localhost:3000/auth/verify", { token });
    //console.log("verifyToken---------",res)
    return res.data; // { valid: true, userId, username }
  } catch (err) {
    console.log("verifyToken---------",err)

    return { valid: false };
  }
}

// ===== Create New Post =====
router.post("/posts", async (req, res) => {
  const { token, content } = req.body;
  if (!token || !content) {
    return res.status(400).json({ message: "Token and content required" });
  }

  try {
    const auth = await verifyToken(token);
    console.log("Auth response:", auth); // ✅ log the response

    if (!auth.valid) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = auth.userId;
    const username = auth.username;

    const [result] = await pool.query(
      "INSERT INTO posts (user_id,  content) VALUES (?, ?)",
      [userId, content]
    );

    res.json({
      id: result.insertId,
      userId,
      username,
      content,
    });
  } catch (err) {
    console.error("Full error:", err); // ✅ log full error
    res.status(500).json({ error: "Something went wrong" });
  }
});


// ===== Get All Posts =====
router.get("/posts", async (req, res) => {

  console.log("req",req.headers.authorization)
  const token = req.headers.authorization?.replace("Bearer ", "");
console.log("token:", token);

  try {

       const auth = await verifyToken(token);
    console.log("Auth response:", auth); // ✅ log the response

    if (!auth.valid) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const [rows] = await pool.query("SELECT * FROM posts ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== Get Posts By User =====
router.get("/posts/user/:id", async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const [rows] = await pool.query(
      "SELECT * FROM posts WHERE user_id = ? ORDER BY id DESC",
      [userId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
