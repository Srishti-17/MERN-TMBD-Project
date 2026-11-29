import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "" : "http://localhost:5000");
const api = axios.create({ baseURL });

export const imageUrl = (url) => (url?.startsWith("/uploads/") ? `${api.defaults.baseURL || ""}${url}` : url);
export default api;