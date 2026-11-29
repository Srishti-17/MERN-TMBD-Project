import React, { useEffect, useState, useMemo } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useParams, Navigate, useSearchParams } from "react-router-dom";
import { Search, Plus, Film, Trash2, Star, ArrowLeft, Clapperboard, X, Upload, Check, Bookmark } from "lucide-react";
import api, { imageUrl } from "./api";

const poster = (path) => {
  if (!path) return "";
  if (path.startsWith("/uploads/")) return imageUrl(path);
  if (path.startsWith("http")) return path;
  return `https://image.tmdb.org/t/p/w500${path}`;
};

const statusLabel = { to_watch: "To Watch", watching: "Watching", done: "Done" };

function Header({ watchlistCount = 0 }) {
  return (
    <header className="topbar">
      <Link to="/" className="brand">
        <span className="brand-icon"><Clapperboard size={21} /></span>
        Reel<span>List</span>
      </Link>
      <nav className="nav-links">
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          <Film size={15} /> Browse Movies
        </NavLink>
        <NavLink to="/watchlist" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          <Bookmark size={15} /> My Watchlist
          {watchlistCount > 0 && <span className="nav-badge">{watchlistCount}</span>}
        </NavLink>
      </nav>
      <span className="top-note">YOUR PERSONAL CINEMA</span>
    </header>
  );
}

function WatchlistCard({ movie, onDelete }) {
  return (
    <article className="movie-card">
      <Link to={`/movie/${movie._id}`} className="poster-wrap">
        {poster(movie.posterUrl) ? (
          <img src={poster(movie.posterUrl)} alt={movie.title} />
        ) : (
          <div className="poster-placeholder"><Film size={34} /><span>No poster</span></div>
        )}
        <span className={`status status-${movie.status}`}>{statusLabel[movie.status]}</span>
      </Link>
      <div className="movie-info">
        <Link to={`/movie/${movie._id}`} className="movie-title">{movie.title}</Link>
        <div className="movie-meta">
          <span>{movie.releaseDate?.slice(0, 4) || "Year unknown"}</span>
          {movie.status === "done" && movie.rating ? (
            <span className="rating"><Star size={13} fill="currentColor" /> {movie.rating}/10</span>
          ) : null}
        </div>
        <button className="icon-button delete-small" title="Delete movie" onClick={() => onDelete(movie)}>
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}

function TmdbMovieCard({ movie, inWatchlist, onAdd, adding }) {
  return (
    <article className="movie-card">
      <Link to={`/movie/${movie.id}`} className="poster-wrap">
        {movie.poster_path ? (
          <img src={poster(movie.poster_path)} alt={movie.title} />
        ) : (
          <div className="poster-placeholder"><Film size={34} /><span>No poster</span></div>
        )}
        {inWatchlist && (
          <span className="badge-tag"><Check size={11} /> Saved</span>
        )}
      </Link>
      <div className="movie-info">
        <Link to={`/movie/${movie.id}`} className="movie-title">{movie.title}</Link>
        <div className="movie-meta">
          <span>{movie.release_date?.slice(0, 4) || "Year unknown"}</span>
          {movie.vote_average ? (
            <span className="rating"><Star size={13} fill="currentColor" /> {movie.vote_average.toFixed(1)}</span>
          ) : null}
        </div>
        <button
          className={`card-add-btn ${inWatchlist ? "added" : ""}`}
          onClick={() => !inWatchlist && onAdd(movie)}
          disabled={inWatchlist || adding === movie.id}
        >
          {inWatchlist ? (
            <><Check size={13} /> In Watchlist</>
          ) : adding === movie.id ? (
            "Adding..."
          ) : (
            <><Plus size={14} /> Add to Watchlist</>
          )}
        </button>
      </div>
    </article>
  );
}

function Home({ watchlist, onAdd, adding, error, setError, message, setMessage }) {
  const [query, setQuery] = useState("");
  const [defaultMovies, setDefaultMovies] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Load all movies by default on initial homepage mount
  useEffect(() => {
    let active = true;
    async function loadDefaultMovies() {
      setLoading(true);
      try {
        // Try /api/tmdb/movies (alias for popular/all movies list)
        const { data } = await api.get("/api/tmdb/movies");
        if (active && data?.data?.results) {
          setDefaultMovies(data.data.results);
        }
      } catch (e) {
        // Fallback to /api/tmdb/search with empty query or search fallback
        try {
          const { data } = await api.get("/api/tmdb/search", { params: { query: "" } });
          if (active && data?.data?.results) {
            setDefaultMovies(data.data.results);
          }
        } catch (err) {
          if (active) setError("Could not load movies. Please check that the backend is running.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDefaultMovies();
    return () => { active = false; };
  }, []);

  async function handleSearch(e) {
    if (e) e.preventDefault();
    const q = query.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.get("/api/tmdb/search", { params: { query: q } });
      const items = data?.data?.results || [];
      setSearchResults(items);
      if (!items.length) {
        setMessage(`No movies found for "${q}". Try another title.`);
      }
    } catch (e) {
      setError(e.response?.data?.message || "Search failed. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  function clearSearch() {
    setQuery("");
    setSearchResults(null);
    setMessage("");
  }

  const displayedMovies = searchResults !== null ? searchResults : defaultMovies;
  const isSearchActive = searchResults !== null;

  return (
    <main className="container">
      <section className="hero">
        <div className="eyebrow">A LITTLE SPACE FOR BIG STORIES</div>
        <h1>Your next favorite<br /><em>is waiting.</em></h1>
        <p>Discover films, build your watchlist, and keep track of every story.</p>
        <form className="searchbar" onSubmit={handleSearch}>
          <Search size={20} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies by title..."
          />
          {query && (
            <button type="button" className="searchbar-clear" title="Clear search" onClick={clearSearch}>
              <X size={16} />
            </button>
          )}
          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search"} <span>↗</span>
          </button>
        </form>
      </section>

      {error && <div className="alert error">{error}<button onClick={() => setError("")}><X size={15} /></button></div>}
      {message && <div className="alert success">{message}<button onClick={() => setMessage("")}><X size={15} /></button></div>}

      <section className="library">
        <div className="section-heading">
          <div>
            <div className="eyebrow">{isSearchActive ? "SEARCH RESULTS" : "FEATURED COLLECTION"}</div>
            <h2>
              {isSearchActive ? `Search: "${query}"` : "All Movies"}
              <span className="count">{displayedMovies.length}</span>
            </h2>
          </div>
          <div className="tabs">
            <button className="active">All Movies</button>
            <button onClick={() => navigate("/watchlist")}>
              My Watchlist ({watchlist.length})
            </button>
          </div>
        </div>

        {loading && !displayedMovies.length ? (
          <div className="empty">
            <Film size={34} />
            <h3>Loading movies...</h3>
            <p>Fetching movies from TMDB.</p>
          </div>
        ) : displayedMovies.length ? (
          <div className="movie-grid">
            {displayedMovies.map((m) => {
              const inWatchlist = watchlist.some((x) => x.tmdbId === m.id);
              return (
                <TmdbMovieCard
                  key={m.id}
                  movie={m}
                  inWatchlist={inWatchlist}
                  onAdd={onAdd}
                  adding={adding}
                />
              );
            })}
          </div>
        ) : (
          <div className="empty">
            <Search size={32} />
            <h3>No movies found</h3>
            <p>Try searching for a different movie title.</p>
            {isSearchActive && (
              <button className="secondary" style={{ marginTop: 15 }} onClick={clearSearch}>
                View All Movies
              </button>
            )}
          </div>
        )}
      </section>
      <footer>This product uses the TMDB API but is not endorsed or certified by TMDB.</footer>
    </main>
  );
}

function WatchlistPage({ watchlist, onDelete, loadWatchlist, error, setError, message, setMessage }) {
  const [status, setStatus] = useState("all");
  const [savedSearch, setSavedSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadWatchlist(status, savedSearch);
  }, [status, savedSearch]);

  return (
    <main className="container">
      <section className="hero" style={{ padding: "45px 0 35px" }}>
        <div className="eyebrow">YOUR PERSONAL ARCHIVE</div>
        <h1>My <em>Watchlist</em></h1>
        <p>Keep track of the movies you want to see, are watching, and have completed.</p>
      </section>

      {error && <div className="alert error">{error}<button onClick={() => setError("")}><X size={15} /></button></div>}
      {message && <div className="alert success">{message}<button onClick={() => setMessage("")}><X size={15} /></button></div>}

      <section className="library" style={{ borderTop: "none" }}>
        <div className="section-heading">
          <div>
            <div className="eyebrow">YOUR COLLECTION</div>
            <h2>Saved Titles <span className="count">{watchlist.length}</span></h2>
          </div>
          <div className="tabs">
            <button onClick={() => navigate("/")}>Browse All Movies</button>
            <button className="active">Watchlist ({watchlist.length})</button>
          </div>
        </div>

        <div className="filters">
          <div className="status-filters">
            {["all", "to_watch", "watching", "done"].map((s) => (
              <button
                key={s}
                className={status === s ? "selected" : ""}
                onClick={() => setStatus(s)}
              >
                {s === "all" ? "All" : statusLabel[s]}
              </button>
            ))}
          </div>
          <input
            className="saved-search"
            value={savedSearch}
            onChange={(e) => setSavedSearch(e.target.value)}
            placeholder="Filter saved titles..."
          />
        </div>

        {watchlist.length ? (
          <div className="movie-grid">
            {watchlist.map((m) => (
              <WatchlistCard key={m._id} movie={m} onDelete={onDelete} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <Film size={34} />
            <h3>Your watchlist is empty</h3>
            <p>Explore the full movie catalog and add films to your collection.</p>
            <button className="primary" style={{ marginTop: 18 }} onClick={() => navigate("/")}>
              Explore Movies <span>↗</span>
            </button>
          </div>
        )}
      </section>
      <footer>This product uses the TMDB API but is not endorsed or certified by TMDB.</footer>
    </main>
  );
}

function MovieDetail({ watchlist, loadWatchlist, onAdd }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [watchlistEntry, setWatchlistEntry] = useState(null);
  const [status, setStatus] = useState("to_watch");
  const [rating, setRating] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isMongoId = useMemo(() => /^[0-9a-fA-F]{24}$/.test(id), [id]);

  useEffect(() => {
    let active = true;
    async function fetchMovieData() {
      setError("");
      // 1. If it's a 24-char hex Mongo ObjectId, fetch from watchlist
      if (isMongoId) {
        try {
          const { data } = await api.get(`/api/watchlist/${id}`);
          if (active && data?.data) {
            setMovie(data.data);
            setWatchlistEntry(data.data);
            setStatus(data.data.status || "to_watch");
            setRating(data.data.rating ?? "");
            setNotes(data.data.notes || "");
            return;
          }
        } catch (e) {
          // If not found in watchlist, fall through to TMDB check
        }
      }

      // 2. Check if ID matches a tmdbId in existing watchlist
      const foundInWatchlist = watchlist.find((m) => m.tmdbId === Number(id) || m._id === id);
      if (foundInWatchlist) {
        setWatchlistEntry(foundInWatchlist);
        setStatus(foundInWatchlist.status || "to_watch");
        setRating(foundInWatchlist.rating ?? "");
        setNotes(foundInWatchlist.notes || "");
      }

      // 3. Fetch TMDB details
      try {
        const tmdbIdToFetch = foundInWatchlist?.tmdbId || id;
        const { data } = await api.get(`/api/tmdb/movie/${tmdbIdToFetch}`);
        if (active && data?.data) {
          const tmdbMovie = data.data;
          setMovie((prev) => ({
            ...tmdbMovie,
            _id: foundInWatchlist?._id || prev?._id,
            releaseDate: tmdbMovie.release_date || prev?.releaseDate,
            genres: tmdbMovie.genres?.map((g) => g.name) || prev?.genres || [],
            posterUrl: foundInWatchlist?.posterUrl || tmdbMovie.poster_path
          }));
        }
      } catch (err) {
        if (active && !foundInWatchlist) {
          setError(err.response?.data?.message || "Movie details not found");
        }
      }
    }

    fetchMovieData();
    return () => { active = false; };
  }, [id, isMongoId, watchlist]);

  async function handleAddFromDetail() {
    if (!movie) return;
    setBusy(true);
    setError("");
    try {
      const tmdbId = movie.id || movie.tmdbId;
      const { data } = await api.post("/api/watchlist", { tmdbId });
      setWatchlistEntry(data.data);
      setMovie(data.data);
      setStatus(data.data.status || "to_watch");
      setMessage(`${data.data.title} added to your watchlist!`);
      await loadWatchlist();
    } catch (e) {
      setError(e.response?.status === 409 ? "Already in your watchlist" : e.response?.data?.message || "Could not add movie");
    } finally {
      setBusy(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    const targetId = watchlistEntry?._id || movie?._id;
    if (!targetId) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.put(`/api/watchlist/${targetId}`, {
        status,
        rating: status === "done" ? (rating === "" ? null : Number(rating)) : null,
        notes
      });
      setMovie(data.data);
      setWatchlistEntry(data.data);
      setMessage("Your changes have been saved.");
      await loadWatchlist();
    } catch (e) {
      setError(e.response?.data?.message || "Could not save changes");
    } finally {
      setBusy(false);
    }
  }

  async function upload(e) {
    e.preventDefault();
    const targetId = watchlistEntry?._id || movie?._id;
    if (!file || !targetId) return;
    const fd = new FormData();
    fd.append("poster", file);
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch(`/api/watchlist/${targetId}/poster`, fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setMovie(data.data);
      setWatchlistEntry(data.data);
      setFile(null);
      setPreview("");
      setMessage("Custom poster uploaded successfully.");
      await loadWatchlist();
    } catch (e) {
      setError(e.response?.data?.message || "Poster upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    const targetId = watchlistEntry?._id || movie?._id;
    if (!targetId) return;
    if (!window.confirm(`Delete "${movie.title}" from your watchlist?`)) return;
    try {
      await api.delete(`/api/watchlist/${targetId}`);
      await loadWatchlist();
      navigate("/watchlist");
    } catch (e) {
      setError(e.response?.data?.message || "Delete failed");
    }
  }

  if (!movie) {
    return (
      <main className="container">
        <button className="back" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>
        {error ? <div className="alert error">{error}</div> : <p>Loading movie details...</p>}
      </main>
    );
  }

  const currentPoster = preview || poster(movie.posterUrl || movie.poster_path);
  const isInWatchlist = Boolean(watchlistEntry);

  return (
    <main className="container detail-container">
      <button className="back" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>
      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert success">{message}</div>}

      <div className="detail-layout">
        <div className="detail-poster">
          {currentPoster ? (
            <img src={currentPoster} alt={movie.title} />
          ) : (
            <div className="poster-placeholder"><Film size={40} /></div>
          )}
        </div>
        <div className="detail-content">
          <div className="eyebrow">MOVIE DETAILS</div>
          <h1>{movie.title}</h1>
          <p className="muted">
            {(movie.releaseDate || movie.release_date)?.slice(0, 4)}
            {movie.genres?.length ? ` · ${movie.genres.join(" / ")}` : ""}
            {movie.vote_average ? ` · ★ ${movie.vote_average.toFixed(1)}/10 TMDB` : ""}
          </p>
          <p className="overview">{movie.overview || "No overview available."}</p>

          {isInWatchlist ? (
            <>
              <form className="edit-form" onSubmit={save}>
                <label>
                  Watching status
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="to_watch">To Watch</option>
                    <option value="watching">Watching</option>
                    <option value="done">Done</option>
                  </select>
                </label>
                {status === "done" && (
                  <label>
                    Your rating (1–10)
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={rating}
                      onChange={(e) => setRating(e.target.value)}
                      placeholder="Give it a score"
                    />
                  </label>
                )}
                <label>
                  Personal notes <span>{notes.length}/500</span>
                  <textarea
                    maxLength={500}
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What did you think? Add a note..."
                  />
                </label>
                <button className="primary" disabled={busy}>
                  {busy ? "Saving..." : "Save changes"}
                </button>
              </form>

              <form className="upload-form" onSubmit={upload}>
                <label className="upload-label">
                  <Upload size={17} /> Replace poster <span>JPEG, PNG or WebP · Max 2 MB</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        if (f.size > 2 * 1024 * 1024) {
                          setError("Image must be 2 MB or smaller.");
                          return;
                        }
                        setFile(f);
                        setPreview(URL.createObjectURL(f));
                      }
                    }}
                  />
                </label>
                {file && <button className="secondary" disabled={busy}>Upload selected poster</button>}
              </form>

              <button className="danger-button" onClick={remove}>
                <Trash2 size={16} /> Delete movie from watchlist
              </button>
            </>
          ) : (
            <div style={{ marginTop: 30 }}>
              <button className="primary" onClick={handleAddFromDetail} disabled={busy}>
                <Plus size={16} /> {busy ? "Adding..." : "Add to Watchlist"}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function App() {
  const [watchlist, setWatchlist] = useState([]);
  const [adding, setAdding] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadWatchlist(status = "all", search = "") {
    try {
      const { data } = await api.get("/api/watchlist", { params: { status, search } });
      setWatchlist(data.data || []);
    } catch (e) {
      // quiet fallback
    }
  }

  useEffect(() => {
    loadWatchlist();
  }, []);

  async function handleAddMovie(movie) {
    const tmdbId = movie.id || movie.tmdbId;
    setAdding(tmdbId);
    setError("");
    setMessage("");
    try {
      await api.post("/api/watchlist", { tmdbId });
      setMessage(`"${movie.title}" added to your watchlist!`);
      await loadWatchlist();
    } catch (e) {
      setError(e.response?.status === 409 ? "This movie is already in your watchlist." : e.response?.data?.message || "Could not add movie.");
    } finally {
      setAdding(null);
    }
  }

  async function handleDeleteMovie(movie) {
    if (!window.confirm(`Remove "${movie.title}" from your watchlist?`)) return;
    try {
      await api.delete(`/api/watchlist/${movie._id}`);
      setMessage(`"${movie.title}" removed from your watchlist.`);
      await loadWatchlist();
    } catch (e) {
      setError(e.response?.data?.message || "Could not delete movie.");
    }
  }

  return (
    <>
      <Header watchlistCount={watchlist.length} />
      <Routes>
        <Route
          path="/"
          element={
            <Home
              watchlist={watchlist}
              onAdd={handleAddMovie}
              adding={adding}
              error={error}
              setError={setError}
              message={message}
              setMessage={setMessage}
            />
          }
        />
        <Route
          path="/watchlist"
          element={
            <WatchlistPage
              watchlist={watchlist}
              onDelete={handleDeleteMovie}
              loadWatchlist={loadWatchlist}
              error={error}
              setError={setError}
              message={message}
              setMessage={setMessage}
            />
          }
        />
        <Route
          path="/search"
          element={
            <Home
              watchlist={watchlist}
              onAdd={handleAddMovie}
              adding={adding}
              error={error}
              setError={setError}
              message={message}
              setMessage={setMessage}
            />
          }
        />
        <Route
          path="/movie/:id"
          element={
            <MovieDetail
              watchlist={watchlist}
              loadWatchlist={loadWatchlist}
              onAdd={handleAddMovie}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
