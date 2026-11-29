import dns from "dns";

dns.setDefaultResultOrder("ipv4first");

const BASE_URLS = [
  "https://api.tmdb.org/3",
  "https://api.themoviedb.org/3"
];

async function fetchFromHost(baseUrl, path, { apiKey, token } = {}) {
  const separator = path.includes("?") ? "&" : "?";
  const url = apiKey
    ? `${baseUrl}${path}${separator}api_key=${encodeURIComponent(apiKey)}`
    : `${baseUrl}${path}`;
  const headers = { accept: "application/json" };
  if (!apiKey && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(10000)
    });
  } catch (err) {
    const detail = err.cause?.code || err.cause?.message || err.message;
    const error = new Error(`Failed to connect to TMDB (${baseUrl}): ${detail}`);
    error.status = 502;
    error.isNetwork = true;
    throw error;
  }

  if (!response.ok) {
    const body = await response.text();
    const error = new Error(`TMDB request failed (${response.status}): ${body}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

async function requestTmdb(path, auth) {
  let lastError;
  for (const baseUrl of BASE_URLS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await fetchFromHost(baseUrl, path, auth);
      } catch (err) {
        lastError = err;
        if (!err.isNetwork) throw err;
      }
    }
  }
  throw lastError;
}

async function tmdbFetch(path) {
  const apiKey = process.env.TMDB_API_KEY?.trim();
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();

  if (!apiKey && !token) {
    const error = new Error("TMDB_API_KEY or TMDB_READ_ACCESS_TOKEN is missing in server/.env");
    error.status = 500;
    throw error;
  }

  if (apiKey) {
    try {
      return await requestTmdb(path, { apiKey });
    } catch (err) {
      if (err.status === 401 && token) {
        return requestTmdb(path, { token });
      }
      throw err;
    }
  }

  return requestTmdb(path, { token });
}

export const getPopularMovies = (page = 1) =>
  tmdbFetch(`/movie/popular?page=${page}`);

export const searchMovies = (query, page = 1) =>
  tmdbFetch(`/search/movie?query=${encodeURIComponent(query)}&page=${page}`);

export const getMovieDetails = (tmdbId) =>
  tmdbFetch(`/movie/${encodeURIComponent(tmdbId)}`);