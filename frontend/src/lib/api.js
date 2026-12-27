import axios from "axios";
import { resolveMockPublicData } from "../mock_data/index.js";

const defaultBaseURL = typeof window === "undefined"
  ? "http://localhost:8080/api/v1"
  : "/api/v1";
const baseURL = import.meta.env.VITE_API_BASE_URL ?? defaultBaseURL;

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 20000,
});

let accessToken = null;
let refreshPromise = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

apiClient.interceptors.request.use((config) => {
  if (config.url && config.url.startsWith("/api/v1/")) {
    config.url = config.url.substring("/api/v1".length);
  }
  if (accessToken) {
    if (config.headers && typeof config.headers.set === "function") {
      config.headers.set("Authorization", `Bearer ${accessToken}`);
    } else {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
  }
  return config;
});

export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = apiClient
      .post("/auth/refresh", {}, { _skipAuthRefresh: true })
      .then(({ data }) => {
        const session = data.data;
        setAccessToken(session.accessToken);
        return session;
      })
      .catch((error) => {
        setAccessToken(null);
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const isAuthEndpoint = request?.url?.includes("/auth/");
    const useOfflineFallback =
      (import.meta.env.DEV || import.meta.env.VITE_USE_MOCK_DATA === "true") &&
      (request?.method || "get").toLowerCase() === "get" &&
      request?.url?.startsWith("/public/");
    const isRailwayFallback =
      error.response?.status === 404 &&
      (error.response?.headers?.["x-railway-fallback"] === "true" ||
        error.response?.data?.message === "Application not found");
    const backendOffline =
      !error.response ||
      error.response.status === 502 ||
      error.response.status === 503 ||
      error.response.status === 504 ||
      isRailwayFallback;

    if (useOfflineFallback && backendOffline) {
      const mockData = resolveMockPublicData(request.url);
      if (mockData !== undefined) {
        return {
          data: { success: true, message: "Offline mock preview", data: mockData },
          status: 200,
          statusText: "OK",
          headers: {},
          config: request,
        };
      }
    }

    if (
      error.response?.status === 401 &&
      request &&
      !request._retriedAfterRefresh &&
      !request._skipAuthRefresh &&
      !isAuthEndpoint
    ) {
      request._retriedAfterRefresh = true;
      try {
        const session = await refreshAccessToken();
        if (request.headers && typeof request.headers.set === "function") {
          request.headers.set("Authorization", `Bearer ${session.accessToken}`);
        } else {
          request.headers = request.headers || {};
          request.headers.Authorization = `Bearer ${session.accessToken}`;
        }
        return apiClient(request);
      } catch (refreshError) {
        setAccessToken(null);
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export function apiErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  return error?.response?.data?.message ?? error?.response?.data?.errorCode ?? fallback;
}

export function publicMediaUrl(id) {
  if (!id) return null;
  if (typeof id === "string" && (id.startsWith("http://") || id.startsWith("https://") || id.startsWith("/"))) {
    return id;
  }
  return `/api/v1/public/media/${encodeURIComponent(id)}`;
}
