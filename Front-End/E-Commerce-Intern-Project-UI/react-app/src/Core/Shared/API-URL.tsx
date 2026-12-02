import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import {
  InternoMicroserviceClient,
  TokenModelDTO,
} from "../API/Interno-Microservice-Client/Interno-Microservice-Client";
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

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  const token = localStorage.getItem("Token");
  const refreshToken = localStorage.getItem("RefreshToken");
  if (!token || !refreshToken) return false;

  const refreshClient = new InternoMicroserviceClient(config.gatewayUrl, API);
  try {
    const response = await refreshClient.refreshToken(
      new TokenModelDTO({
        token,
        refreshToken,
      }),
    );
    if (response.isSuccess && response.data?.token) {
      localStorage.setItem("Token", response.data.token);
      if (response.data.refreshToken) {
        localStorage.setItem("RefreshToken", response.data.refreshToken);
      }
      return true;
    }
    return false;
  } catch (err) {
    console.error(getApiErrorMessage(err, { notify: false }));
    return false;
  }
}

function forceLogin() {
  localStorage.clear();
  localStorage.setItem("isRedirected", "true");
  window.location.href = "/Home/Login";
}

API.interceptors.request.use(
  (requestConfig) => {
    const token = localStorage.getItem("Token");
    if (token) {
      requestConfig.headers.Authorization = `Bearer ${token}`;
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
    const isRedirected = localStorage.getItem("isRedirected");

    if (status !== 401 || !original || original._retry || isRedirected) {
      return Promise.reject(error);
    }

    // Avoid infinite loop if refresh itself returns 401
    if (original.url?.includes("/Auth/RefreshToken")) {
      forceLogin();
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
      original.headers = original.headers ?? {};
      original.headers.Authorization = `Bearer ${nextToken}`;
    }

    // Stay on the same page and replay the failed request
    return API.request(original);
  },
);
