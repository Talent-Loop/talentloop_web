
import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";

import {
  startGlobalLoading,
  stopGlobalLoading,
} from "./globalLoading";

const API_URL =
  "https://backend-talentloop.onrender.com/api/v1";

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

type RetryableRequest = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

let refreshPromise: Promise<string | null> | null = null;

// Attach the current admin access token.
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    startGlobalLoading();

    return config;
  }
);

// Handle expired tokens.
api.interceptors.response.use(
  (response) => {
    stopGlobalLoading();
    return response;
  },

  async (error: AxiosError) => {
    stopGlobalLoading();

    const originalRequest = error.config as
      | RetryableRequest
      | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/auth/refresh-token")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken = localStorage.getItem(
      "adminRefreshToken"
    );

    if (!refreshToken) {
      localStorage.removeItem("token");
      localStorage.removeItem("adminRefreshToken");

      if (window.location.pathname.startsWith("/admin")) {
        window.location.href = "/admin/login";
      }

      return Promise.reject(error);
    }

    try {
      // Prevent multiple simultaneous refresh requests.
      if (!refreshPromise) {
        refreshPromise = axios
          .patch(
            `${API_URL}/auth/refresh-token`,
            { refreshToken },
            {
              headers: {
                "Content-Type": "application/json",
              },
              timeout: 15000,
            }
          )
          .then((response) => {
            const tokens =
              response.data?.data ?? response.data;

            const newAccessToken = tokens?.accessToken;
            const newRefreshToken = tokens?.refreshToken;

            if (!newAccessToken || !newRefreshToken) {
              throw new Error(
                "Refresh response did not include both tokens."
              );
            }

            localStorage.setItem("token", newAccessToken);
            localStorage.setItem(
              "adminRefreshToken",
              newRefreshToken
            );

            return newAccessToken as string;
          })
          .catch((refreshError: unknown) => {
            const refreshStatus = axios.isAxiosError(
              refreshError
            )
              ? refreshError.response?.status
              : undefined;

            if (
              refreshStatus === 401 ||
              refreshStatus === 403
            ) {
              localStorage.removeItem("token");
              localStorage.removeItem("adminRefreshToken");

              if (
                window.location.pathname.startsWith("/admin")
              ) {
                window.location.href = "/admin/login";
              }
            }

            return null;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      if (!newAccessToken) {
        return Promise.reject(error);
      }

      // Retry the original request with the new token.
      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export default api;
