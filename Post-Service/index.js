// index.js
const express = require("express");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// JSON middleware
app.use(express.json());

// Import Post Service routes
const postRoutes = require("./Post");
app.use("/", postRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Post Service running on port ${PORT}`);
});
