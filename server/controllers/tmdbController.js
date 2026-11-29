import { searchMovies, getMovieDetails, getPopularMovies } from "../services/tmdbService.js";

export async function getPopular(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const data = await getPopularMovies(page);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function search(req, res, next) {
  try {
    const query = String(req.query.query || "").trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    if (!query) {
      const data = await getPopularMovies(page);
      return res.json({ success: true, data });
    }
    const data = await searchMovies(query, page);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function details(req, res, next) {
  try {
    const data = await getMovieDetails(req.params.tmdbId);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}