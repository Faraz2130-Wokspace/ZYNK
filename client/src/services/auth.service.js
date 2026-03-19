import api from "./api.js";

export const registerUser = async (payload) => {
  try {
    const res = await api.post("/auth/register", payload);
    return res.data?.data || res.data;
  } catch (error) {
    throw error;
  }
};

export const loginUser = async (payload) => {
  try {
    const res = await api.post("/auth/login", payload);
    return res.data?.data || res.data;
  } catch (error) {
    throw error;
  }
};

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout");
  } catch (error) {
    // Still clear local state even if server call fails
  }
};

// Backward-compatible aliases
export const registerRequest = async (payload) => {
  const response = await api.post("/auth/register", payload);
  return { ...response, data: response.data?.data || response.data };
};
export const loginRequest = async (payload) => {
  const response = await api.post("/auth/login", payload);
  return { ...response, data: response.data?.data || response.data };
};

