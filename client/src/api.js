import axios from "axios";

const rawBaseURL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "" : "https://movie-watchlist-api-c0b3.onrender.com");
const baseURL = rawBaseURL ? rawBaseURL.replace(/\/+$/, "") : "";

const api = axios.create({
  baseURL,
  withCredentials: true
});

export const imageUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("/uploads/")) {
    const base = api.defaults.baseURL || (import.meta.env.DEV ? "" : "https://movie-watchlist-api-c0b3.onrender.com");
    return `${base}${url}`;
  }
  return url;
};

export default api;