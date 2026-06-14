import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { createRateLimiter } from "./middleware/rateLimiter.middleware";
import { requestLogger } from "./middleware/logger.middleware";
import ingestionRouter from "./api/ingestion.routes";
import sessionsRoutes from "./modules/sessions/sessions.routes";
import medicationsRoutes from "./modules/medications/medications.routes";
import analyticsRoutes from "./modules/analytics/analytics.routes";
import chatRoutes from "./modules/chat/chat.routes";
import exportRoutes from "./modules/export/export.routes";
import patientsRoutes from "./modules/patients/patients.routes";
import accessRoutes from "./modules/access/access.routes";

const app = express();

// ── CORS ──────────────────────────────────────────────────────────────────
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, Postman, mobile apps, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      console.warn(`[CORS] Blocked origin: ${origin}`);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

// ── Core Middleware ────────────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(requestLogger);

// ── Rate Limiting ─────────────────────────────────────────────────────────
app.use("/api/ingest",   createRateLimiter({ windowMs: 60_000, max: 30,  message: "Too many ingestion requests" }));
app.use("/api/chat",     createRateLimiter({ windowMs: 60_000, max: 60,  message: "Too many chat requests" }));
app.use("/api/access-requests", createRateLimiter({ windowMs: 60_000, max: 10, message: "Too many access requests" }));
app.use(               createRateLimiter({ windowMs: 60_000, max: 200 }));

// ── Health ────────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "youken-api",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    env: process.env.NODE_ENV || "development",
  });
});

// ── Routes ────────────────────────────────────────────────────────────────
app.use("/api/ingest",           ingestionRouter);
app.use("/api/sessions",         sessionsRoutes);
app.use("/api/medications",      medicationsRoutes);
app.use("/api/analytics",        analyticsRoutes);
app.use("/api/chat",             chatRoutes);
app.use("/api/export",           exportRoutes);
app.use("/api/patients",         patientsRoutes);
app.use("/api/access-requests",  accessRoutes);

// ── Error Handling ────────────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || "5000", 10);
app.listen(PORT, () => {
  console.log(`\n🚀 YOUKEN API v2.0 running on port ${PORT}`);
  console.log(`   Health:   http://localhost:${PORT}/health`);
  console.log(`   CORS:     ${allowedOrigins.join(", ")}`);
  console.log(`   Env:      ${process.env.NODE_ENV || "development"}\n`);
});

export default app;
