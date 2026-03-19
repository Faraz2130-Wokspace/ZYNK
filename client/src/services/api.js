import axios from "axios";
import { API_BASE_URL } from "../constants/index.js";

const api = axios.create({
  // HARDCODE 5050 to match your running server
  baseURL: API_BASE_URL,
  withCredentials: true, // Crucial for CORS
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;