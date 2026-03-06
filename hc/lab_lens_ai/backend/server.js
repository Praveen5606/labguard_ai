require("dotenv").config();
const express   = require("express");
const cors      = require("cors");
const mongoose  = require("mongoose");

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "10mb" }));

// ── Routes ────────────────────────────────────────────────────
app.use("/api/auth",    require("./routes/auth"));
app.use("/api/reports", require("./routes/reports"));

// ── DB + Start ────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/lablens_ai")
  .then(() => {
    console.log("[DB] Connected to MongoDB");
    app.listen(PORT, () => console.log(`[Server] Running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error("[DB] Connection failed:", err.message);
    process.exit(1);
  });
