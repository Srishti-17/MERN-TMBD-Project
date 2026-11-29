import fs from "fs";
import path from "path";
import Watchlist from "../models/Watchlist.js";
import { getMovieDetails } from "../services/tmdbService.js";

const removeCustomFile = (item) => {
  if (item?.posterSource === "custom" && item.posterUrl) {
    const filename = path.basename(item.posterUrl);
    const filePath = path.resolve("uploads", filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
};

export async function createItem(req, res, next) {
  try {
    const tmdbId = Number(req.body.tmdbId);
    if (!Number.isInteger(tmdbId) || tmdbId <= 0)
      return res.status(400).json({ success: false, message: "Valid tmdbId is required" });
    if (await Watchlist.findOne({ tmdbId }))
      return res.status(409).json({ success: false, message: "This movie is already in your watchlist" });

    const movie = await getMovieDetails(tmdbId);
    const item = await Watchlist.create({
      tmdbId: movie.id,
      title: movie.title,
      overview: movie.overview || "",
      releaseDate: movie.release_date || "",
      genres: (movie.genres || []).map(g => g.name),
      posterUrl: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : "",
      posterSource: "tmdb",
      status: "to_watch"
    });
    res.status(201).json({ success: true, data: item });
  } catch (err) { next(err); }
}

export async function listItems(req, res, next) {
  try {
    const filter = {};
    const status = String(req.query.status || "");
    const search = String(req.query.search || "").trim();
    if (status && status !== "all") {
      if (!["to_watch", "watching", "done"].includes(status))
        return res.status(400).json({ success: false, message: "Invalid status filter" });
      filter.status = status;
    }
    if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    const items = await Watchlist.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (err) { next(err); }
}

export async function getItem(req, res, next) {
  try {
    const item = await Watchlist.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Movie not found" });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
}

export async function updateItem(req, res, next) {
  try {
    const { status, rating, notes } = req.body;
    const updates = {};
    if (status !== undefined) {
      if (!["to_watch", "watching", "done"].includes(status))
        return res.status(400).json({ success: false, message: "Invalid status" });
      updates.status = status;
    }
    const current = await Watchlist.findById(req.params.id);
    if (!current) return res.status(404).json({ success: false, message: "Movie not found" });
    const finalStatus = updates.status ?? current.status;
    if (rating !== undefined) {
      if (rating === null || rating === "") {
        updates.rating = null;
      } else if (finalStatus !== "done") {
        return res.status(400).json({ success: false, message: "Rating is allowed only when status is done" });
      } else if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 10) {
        return res.status(400).json({ success: false, message: "Rating must be between 1 and 10" });
      } else {
        updates.rating = Number(rating);
      }
    } else if (updates.status && updates.status !== "done") {
      updates.rating = null;
    }
    if (notes !== undefined) {
      if (typeof notes !== "string" || notes.length > 500)
        return res.status(400).json({ success: false, message: "Notes must be 500 characters or fewer" });
      updates.notes = notes;
    }
    const item = await Watchlist.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
}

export async function uploadPoster(req, res, next) {
  try {
    const item = await Watchlist.findById(req.params.id);
    if (!item) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: "Movie not found" });
    }
    if (!req.file) return res.status(400).json({ success: false, message: "Poster file is required" });
    removeCustomFile(item);
    item.posterUrl = `/uploads/${req.file.filename}`;
    item.posterSource = "custom";
    await item.save();
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
}

export async function deleteItem(req, res, next) {
  try {
    const item = await Watchlist.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Movie not found" });
    removeCustomFile(item);
    await item.deleteOne();
    res.json({ success: true, message: "Movie deleted" });
  } catch (err) { next(err); }
}