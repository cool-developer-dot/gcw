const express = require("express");
const dns = require("dns");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const hpp = require("hpp");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);
dns.setDefaultResultOrder("ipv4first");

const app = express();
// When behind Nginx/Cloudflare, trust the first proxy hop so req.ip, secure cookies, etc. work correctly.
// Set TRUST_PROXY=1 in production.
if (process.env.TRUST_PROXY === "1" || process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// ── Security Log File ────────────────────────────
const logDir = path.join(__dirname, "logs");
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);

const securityLog = (type, ip, details) => {
  const entry = `[${new Date().toISOString()}] [${type}] IP:${ip} | ${details}\n`;
  fs.appendFileSync(path.join(logDir, "security.log"), entry);
  if (type === "SUSPICIOUS" || type === "BLOCKED") {
    console.warn(`🚨 ${entry.trim()}`);
  }
};

// ── Security Middleware ──────────────────────────
// 1. Helmet — HTTP security headers
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https://res.cloudinary.com"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
}));

// 2. CORS
// Production-ready CORS:
// - CLIENT_URLS can be a comma-separated list (e.g. "https://example.com,https://www.example.com")
// - If you deploy frontend+backend behind same domain (via Nginx), you can keep strict origins.
const allowedOrigins = (process.env.CLIENT_URLS || process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)
  .concat(["http://localhost:3000"]);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      securityLog("BLOCKED", "unknown", `CORS blocked origin: ${origin}`);
      callback(new Error("CORS not allowed"));
    }
  },
  credentials: true,
}));

// 3. Body parsers with size limits
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// 4. MongoDB injection protection
app.use(mongoSanitize({
  onSanitize: ({ req, key }) => {
    securityLog("SUSPICIOUS", req.ip, `MongoDB injection attempt on key: ${key}`);
  },
}));

// 5. XSS protection
app.use(xss());

// 6. HTTP Parameter Pollution protection
app.use(hpp());

// 7. Suspicious request detection
app.use((req, res, next) => {
  const suspicious = [
    /(\$where|\$ne|\$gt|\$lt|\$regex)/i,   // NoSQL injection
    /(<script|javascript:|onerror=)/i,       // XSS
    /(union.*select|drop.*table|insert.*into)/i, // SQL injection
    /(\.\.\/|\.\.\\)/,                        // Path traversal
  ];
  const payload = JSON.stringify(req.body) + req.url + JSON.stringify(req.query);
  if (suspicious.some(pattern => pattern.test(payload))) {
    securityLog("SUSPICIOUS", req.ip, `Pattern match on: ${req.method} ${req.url}`);
  }
  next();
});

// ── Rate Limiters ────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: "Too many requests, please try again later." },
  handler: (req, res, next, options) => {
    securityLog("BLOCKED", req.ip, `Rate limit exceeded: ${req.method} ${req.url}`);
    res.status(429).json(options.message);
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many attempts, try again in 15 minutes" },
  keyGenerator: (req) => req.ip,
  handler: (req, res, next, options) => {
    securityLog("BLOCKED", req.ip, `Auth rate limit exceeded: ${req.body?.email || "unknown"}`);
    res.status(429).json(options.message);
  },
});

const withdrawLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: "Too many withdrawal requests" },
  keyGenerator: (req) => req.ip,
  handler: (req, res, next, options) => {
    securityLog("BLOCKED", req.ip, `Withdrawal rate limit exceeded`);
    res.status(429).json(options.message);
  },
});

const depositLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many deposit requests" },
  keyGenerator: (req) => req.ip,
});

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { success: false, message: "Too many admin requests" },
  keyGenerator: (req) => req.ip,
  handler: (req, res, next, options) => {
    securityLog("SUSPICIOUS", req.ip, `Admin rate limit exceeded`);
    res.status(429).json(options.message);
  },
});

app.use("/api/", limiter);

// ── Request Logging ──────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (res.statusCode >= 400) {
      securityLog(
        res.statusCode >= 500 ? "ERROR" : "WARN",
        req.ip,
        `${req.method} ${req.url} → ${res.statusCode} (${duration}ms)`
      );
    }
  });
  next();
});

// ── Database Connection ──────────────────────────
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/gwc_database")
  .then(async () => {
    console.log("✅ MongoDB Connected");

    try {
      const User = require("./models/User");
      const admin = await User.findOne({ role: "admin" });
      if (!admin) {
        await User.create({
          name: "GWC Admin",
          email: process.env.ADMIN_EMAIL || "admin@gwc.com",
          phone: "03000000000",
          password: process.env.ADMIN_PASSWORD || "Admin@12345",
          role: "admin",
          isAdmin: true,
          isEmailVerified: true,
          status: "active",
          referralCode: "GWCADMIN",
        });
        console.log("✅ Admin created:", process.env.ADMIN_EMAIL || "admin@gwc.com");
      } else {
        console.log("✅ Admin exists:", admin.email);
      }
    } catch (err) {
      console.log("Admin setup error:", err.message);
    }

    if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
    if (!fs.existsSync("uploads/deposits")) fs.mkdirSync("uploads/deposits");
    console.log("✅ Uploads folder ready");
    console.log("✅ Security logging active → logs/security.log");
  })
  .catch((err) => console.error("❌ MongoDB Error:", err));

// ── Routes ───────────────────────────────────────
app.use("/api/auth",       authLimiter,    require("./routes/auth"));
app.use("/api/user",                       require("./routes/user"));
app.use("/api/staking",                    require("./routes/staking"));
app.use("/api/deposit",    depositLimiter, require("./routes/deposit"));
app.use("/api/withdrawal", withdrawLimiter,require("./routes/withdrawal"));
app.use("/api/referral",                   require("./routes/referral"));
app.use("/api/admin",      adminLimiter,   require("./routes/admin"));
app.use("/api/transaction",                require("./routes/transaction"));

// ── Static files ─────────────────────────────────
app.use("/uploads", express.static("uploads"));

// ── Health Check ─────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "GWC API is running", time: new Date() });
});

// ── 404 Handler ──────────────────────────────────
app.use((req, res) => {
  securityLog("WARN", req.ip, `404: ${req.method} ${req.url}`);
  res.status(404).json({ success: false, message: "Route not found" });
});

// ── Global Error Handler ─────────────────────────
app.use((err, req, res, next) => {
  securityLog("ERROR", req.ip, `${err.message} on ${req.method} ${req.url}`);
  console.error(err.stack);
  // Production mein error details hide karo
  const msg = process.env.NODE_ENV === "production"
    ? "Something went wrong"
    : err.message;
  res.status(500).json({ success: false, message: msg });
});

// ── Start Server ─────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 GWC Server running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`🛡️  Security: helmet + mongoSanitize + xss + hpp + rateLimiting`);
});