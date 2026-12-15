
import axios from "axios";
import type {
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

import {
  startGlobalLoading,
  stopGlobalLoading,
} from "./globalLoading";

const api: AxiosInstance = axios.create({
  baseURL: "https://backend-talentloop.onrender.com/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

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

api.interceptors.response.use(
  (response) => {
    stopGlobalLoading();
    return response;
  },
  (error) => {
    stopGlobalLoading();
    return Promise.reject(error);
  }
);

export default api;
