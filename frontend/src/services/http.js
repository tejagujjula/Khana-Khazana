import axios from "axios";
import { getAuthToken } from "./authToken.js";

/**
 * Axios instance for the Express API (Vite proxies /api → backend).
 */
export const http = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

http.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
