// middleware/authMiddleware.js

// JWT library import (token को verify करने के लिए)
const jwt = require("jsonwebtoken");

/**
 * Middleware: authenticateToken
 * - Request के साथ आने वाले JWT token को verify करता है
 * - अगर valid है तो request आगे जाने देता है
 * - अगर invalid या missing है तो error return करता है
 */
const authenticateToken = (req, res, next) => {
  // 1. Client request से "Authorization" header निकालो
  // Format होना चाहिए: "Bearer <token>"
  const authHeader = req.headers["authorization"];

  // 2. Header से actual token निकालो (Bearer हटाकर सिर्फ token)
  const token = authHeader && authHeader.split(" ")[1];

  // 3. अगर token ही नहीं है तो "401 Unauthorized" भेजो
  if (!token) return res.sendStatus(401);

  // 4. Token verify करो (secret key से match करना ज़रूरी है)
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    // अगर token गलत है या expire हो गया है → "403 Forbidden"
    if (err) return res.sendStatus(403);

    // 5. अगर valid है तो decoded user data request object में save कर दो
    // ताकि अगला route handler उसे access कर सके
    req.user = user;

    // 6. Next middleware/route handler को control पास कर दो
    next();
  });
};

// Middleware export करो ताकि पूरे project में reuse कर सको
module.exports = authenticateToken;
