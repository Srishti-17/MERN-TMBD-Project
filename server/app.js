import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import tmdbRoutes from "./routes/tmdbRoutes.js";
import watchlistRoutes from "./routes/watchlistRoutes.js";
import { notFound, errorHandler } from "./middlewares/errorMiddleware.js";

const app = express();

const defaultAllowedOrigins = [
  "https://mern-tmbd-project.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

const envOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = new Set([
  ...defaultAllowedOrigins.map((o) => o.replace(/\/+$/, "")),
  ...envOrigins
]);

const localDevOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/;
const vercelProjectPattern = /^https:\/\/mern-tmbd-project(-[a-z0-9-]+)?\.vercel\.app$/;

const corsOptions = {
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    const normalized = origin.replace(/\/+$/, "");
    if (
      allowedOrigins.has(normalized) ||
      localDevOriginPattern.test(normalized) ||
      vercelProjectPattern.test(normalized)
    ) {
      return cb(null, true);
    }
    const err = new Error(`Not allowed by CORS: ${origin}`);
    err.status = 403;
    cb(err);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());
app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/health", (req, res) => res.status(200).json({
  status: "ok",
  uptime: process.uptime(),
  db: mongoose.connection.readyState,
  timestamp: new Date().toISOString()
}));
app.use("/api/tmdb", tmdbRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;