const express = require("express");
const cors = require("cors");
const { admin, db, projectId } = require("./firebase");
const { requireAuth } = require("./middleware/auth");
const { VALID_PROVINCES, sanitizeRecord, sanitizeRecordsMap } = require("./provinces");

const app = express();
const PORT = Number(process.env.PORT || 8080);

const defaultOrigins = [
  "https://china-footprints.web.app",
  "https://china-footprints.firebaseapp.com",
];
const envOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const allowedOrigins = new Set([...defaultOrigins, ...envOrigins]);

function isOriginAllowed(origin) {
  if (!origin) return true; // curl / health checks / server-to-server
  if (allowedOrigins.has(origin)) return true;
  // Allow local development origins
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (isOriginAllowed(origin)) return callback(null, true);
      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "PUT", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 600,
  })
);
app.use(express.json({ limit: "256kb" }));

function userDocRef(uid) {
  return db.collection("users").doc(uid).collection("data").doc("footprints");
}

// Public health check
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "china-footprints-api",
    version: "1.0.0",
    projectId,
    time: new Date().toISOString(),
  });
});

// Get current user's footprints (strictly scoped by verified uid)
app.get("/api/footprints", requireAuth, async (req, res, next) => {
  try {
    const snap = await userDocRef(req.user.uid).get();
    if (!snap.exists) {
      return res.json({ exists: false, records: {}, updatedAt: null });
    }
    const data = snap.data() || {};
    return res.json({
      exists: true,
      records: data.records && typeof data.records === "object" ? data.records : {},
      updatedAt: data.updatedAt && data.updatedAt.toDate ? data.updatedAt.toDate().toISOString() : null,
    });
  } catch (err) {
    return next(err);
  }
});

// Replace current user's full footprints map (also used for backup import / migration)
app.put("/api/footprints", requireAuth, async (req, res, next) => {
  try {
    const cleanRecords = sanitizeRecordsMap(req.body?.records);
    await userDocRef(req.user.uid).set(
      {
        version: 1,
        records: cleanRecords,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: false }
    );
    return res.json({ ok: true, count: Object.keys(cleanRecords).length, records: cleanRecords });
  } catch (err) {
    return next(err);
  }
});

// Update a single province record atomically
app.patch("/api/footprints/:province", requireAuth, async (req, res, next) => {
  try {
    const province = decodeURIComponent(req.params.province || "");
    if (!VALID_PROVINCES.has(province)) {
      return res.status(400).json({ error: "INVALID_PROVINCE", message: `无效的省份名称：${province}` });
    }

    const sanitized = sanitizeRecord(req.body);
    const ref = userDocRef(req.user.uid);

    if (!sanitized) {
      await ref.set(
        {
          version: 1,
          records: { [province]: admin.firestore.FieldValue.delete() },
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      return res.json({ ok: true, province, record: null });
    }

    await ref.set(
      {
        version: 1,
        records: { [province]: sanitized },
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    return res.json({ ok: true, province, record: sanitized });
  } catch (err) {
    return next(err);
  }
});

// Error handler
app.use((err, _req, res, _next) => {
  if (err && err.message === "Origin not allowed by CORS") {
    return res.status(403).json({ error: "CORS_FORBIDDEN", message: "来源域名未被允许" });
  }
  const status = err.status || 500;
  if (status >= 500) {
    console.error("Unhandled API error:", err);
  }
  return res.status(status).json({
    error: status >= 500 ? "INTERNAL_ERROR" : "BAD_REQUEST",
    message: status >= 500 ? "服务器内部错误" : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`china-footprints-api listening on :${PORT} (project=${projectId})`);
});
