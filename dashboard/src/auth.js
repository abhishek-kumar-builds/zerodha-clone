import axios from "axios";

export const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:3002";

export const FRONTEND_URL =
  process.env.REACT_APP_FRONTEND_URL || "http://localhost:3000";

export const captureTokenFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  const tokenFromUrl = params.get("token");
  if (tokenFromUrl) {
    localStorage.setItem("token", tokenFromUrl);
    params.delete("token");
    const remaining = params.toString();
    const nextUrl = remaining ? `${window.location.pathname}?${remaining}` : window.location.pathname;
    window.history.replaceState({}, "", nextUrl);
  }
};

export const getToken = () => localStorage.getItem("token");

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("username");
};

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
      window.location.href = `${FRONTEND_URL}/login`;
    }
    return Promise.reject(error);
  }
);
