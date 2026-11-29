import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import tmdbRoutes from "./routes/tmdbRoutes.js";
import watchlistRoutes from "./routes/watchlistRoutes.js";
import { notFound, errorHandler } from "./middlewares/errorMiddleware.js";

const app = express();
const envOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
const allowedOrigins = new Set(["http://localhost:5173", "http://127.0.0.1:5173", ...envOrigins]);
const localDevOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/;

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.has(origin) || localDevOriginPattern.test(origin)) {
      return cb(null, true);
    }
    const err = new Error(`Not allowed by CORS: ${origin}`);
    err.status = 403;
    cb(err);
  }
}));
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