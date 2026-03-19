import api from "./api.js";

export const registerRequest = (payload) =>
  api.post("/auth/register", payload);

export const loginRequest = (payload) => api.post("/auth/login", payload);

