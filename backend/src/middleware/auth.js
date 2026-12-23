const { auth } = require("../firebase");

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "UNAUTHORIZED", message: "缺少登录凭证" });
  }

  const idToken = header.slice("Bearer ".length).trim();
  if (!idToken) {
    return res.status(401).json({ error: "UNAUTHORIZED", message: "登录凭证为空" });
  }

  try {
    const decoded = await auth.verifyIdToken(idToken);
    req.user = {
      uid: decoded.uid,
      email: decoded.email || null,
    };
    return next();
  } catch (err) {
    console.warn("ID token verification failed:", err.code || err.message);
    return res.status(401).json({ error: "INVALID_TOKEN", message: "登录已过期或无效，请重新登录" });
  }
}

module.exports = { requireAuth };
