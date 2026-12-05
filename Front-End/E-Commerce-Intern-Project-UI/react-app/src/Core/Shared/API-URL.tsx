import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { config } from "../config";
import { getApiErrorMessage } from "./getApiErrorMessage";

export {
  config,
  getBannerImageUrl,
  getCategoryImageUrl,
  getProductImageUrl,
} from "../config";

export const API = axios.create({
  baseURL: config.gatewayUrl,
});

/** Bare client — no auth interceptors — used only for refresh to avoid loops. */
const refreshHttp = axios.create({
  baseURL: config.gatewayUrl,
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<boolean> | null = null;

function isAuthRefreshUrl(url?: string) {
  return !!url && /\/Auth\/RefreshToken/i.test(url);
}

function isOnLoginPage() {
  return (
    typeof window !== "undefined" &&
    window.location.pathname.toLowerCase().includes("/login")
  );
}

function setAuthHeader(cfg: InternalAxiosRequestConfig, token: string) {
  if (!cfg.headers) {
    cfg.headers = {} as InternalAxiosRequestConfig["headers"];
  }
  const headers = cfg.headers as {
    set?: (key: string, value: string) => void;
    Authorization?: string;
  };
  if (typeof headers.set === "function") {
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    headers.Authorization = `Bearer ${token}`;
  }
}

async function refreshAccessToken(): Promise<boolean> {
  const token = localStorage.getItem("Token");
  const refreshToken = localStorage.getItem("RefreshToken");
  if (!token || !refreshToken) return false;

  try {
    const { data } = await refreshHttp.post("/Auth/RefreshToken", {
      token,
      refreshToken,
    });

    const payload = data?.data ?? data;
    const nextToken = payload?.token as string | undefined;
    const nextRefresh = payload?.refreshToken as string | undefined;

    if (data?.isSuccess === false || !nextToken) {
      return false;
    }

    localStorage.setItem("Token", nextToken);
    if (nextRefresh) {
      localStorage.setItem("RefreshToken", nextRefresh);
    }
    localStorage.removeItem("isRedirected");
    return true;
  } catch (err) {
    console.error(getApiErrorMessage(err));
    return false;
  }
}

function forceLogin() {
  localStorage.removeItem("Token");
  localStorage.removeItem("RefreshToken");
  localStorage.setItem("isRedirected", "true");
  if (!isOnLoginPage()) {
    window.location.href = "/Home/Login";
  }
}

API.interceptors.request.use(
  (requestConfig) => {
    const token = localStorage.getItem("Token");
    if (token && !isAuthRefreshUrl(requestConfig.url)) {
      setAuthHeader(requestConfig, token);
    }
    return requestConfig;
  },
  (error) => Promise.reject(error),
);

API.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    if (status !== 401 || !original) {
      return Promise.reject(error);
    }

    // Refresh endpoint failed — session is dead
    if (isAuthRefreshUrl(original.url)) {
      forceLogin();
      return Promise.reject(error);
    }

    // Already retried, or we're on the login page
    if (original._retry || isOnLoginPage()) {
      return Promise.reject(error);
    }

    original._retry = true;

    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }

    const ok = await refreshPromise;
    if (!ok) {
      forceLogin();
      return Promise.reject(error);
    }

    const nextToken = localStorage.getItem("Token");
    if (nextToken) {
      setAuthHeader(original, nextToken);
    }

    return API.request(original);
  },
);
