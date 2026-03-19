import api from "./api.js";

export const registerUser = async (payload) => {
  try {
    const res = await api.post("/auth/register", payload);
    return res.data;
  } catch (error) {
    throw error;
  }
};

export const loginUser = async (payload) => {
  try {
    const res = await api.post("/auth/login", payload);
    return res.data;
  } catch (error) {
    throw error;
  }
};

// Backward-compatible aliases
export const registerRequest = (payload) => api.post("/auth/register", payload);
export const loginRequest = (payload) => api.post("/auth/login", payload);

