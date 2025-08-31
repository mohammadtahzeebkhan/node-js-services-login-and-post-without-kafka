const express = require("express");
require("dotenv").config();

const authenticateToken = require("./middleware/authMiddleware");
const pool = require("./db");  // DB connection import

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Public Routes (Register / Login)
const authRouter = require("./auth");
app.use("/auth", authRouter);


// Protected Route (needs valid JWT token)
app.get("/profile", authenticateToken, async (req, res) => {
  try {
    // JWT से userId निकला
    const userId = req.user.id;

    // DB से सिर्फ id और username निकालना
    const [rows] = await pool.query(
      "SELECT id, username FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = rows[0];

    res.json({
      message: "Welcome to your profile!",
      userId: user.id,
      username: user.username, // अब username return होगा
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});



// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
