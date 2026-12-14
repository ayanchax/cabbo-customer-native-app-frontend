import { env } from "@/config";
import { create, type AxiosInstance } from "axios";


// Development-only API logging.
const attachDevLogger = (client: AxiosInstance, label: string) => {
  if (!__DEV__) return;

  client.interceptors.request.use((config) => {
    console.log(
      `[${label}] → ${config.method?.toUpperCase()} ${config.url?.split("?")[0]}`
    );

    return config;
  });

  client.interceptors.response.use(
    (response) => {
      console.log(
        `[${label}] ← ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url?.split("?")[0]}`
      );
      // console the response data if available for debugging
      if (response.data) {
        console.log(`[${label}] Response data:`, response.data);
      }

      return response;
    },
    (error) => {
      console.warn(
        `[${label}] ✕ ${error.response?.status ?? "NETWORK ERROR"} ${error.config?.method?.toUpperCase()} ${error.config?.url?.split("?")[0]}`,
        error.code ?? ""
      );
      // console the response data if available for debugging
      if (error.response?.data) {
        console.warn(`[${label}] Response data:`, error.response.data);
      }

      return Promise.reject(error);
    }
  );
};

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

attachDevLogger(api, "CABBO API");
attachDevLogger(publicApi, "PUBLIC API");
