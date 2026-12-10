import { env } from "@/config";
import { create } from "axios";

// Requests to Cabbo use relative endpoint paths so credentials stay with the API.
export const api = create({
  baseURL: env.apiBaseUrl,
  allowAbsoluteUrls: false,
  withCredentials: true,
  timeout: 8000, // 8 seconds
});

api.interceptors.request.use((config) => {
  if (!env.apiBaseUrl) {
    throw new Error("API base URL is not configured");
  }
  return config;
});

// External services must not inherit backend credentials or future auth headers.
export const publicApi = create({
  withCredentials: false,
  timeout: 8000, // 8 seconds
});
