import { Router } from "express";
import { search, details, getPopular } from "../controllers/tmdbController.js";
const router = Router();
router.get("/popular", getPopular);
router.get("/movies", getPopular);
router.get("/search", search);
router.get("/movie/:tmdbId", details);
export default router;