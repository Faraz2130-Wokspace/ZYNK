import api from "./api.js";

export const getAllUsers = async () => {
  try {
    const response = await api.get("/users");
    return response.data?.data || response.data || [];
  } catch (error) {
    return [];
  }
};

export const getUserRequest = async (id) => {
  const response = await api.get(`/users/${id}`);
  return { ...response, data: response.data?.data || response.data };
};

export const updateUser = async (id, payload) => {
  try {
    const response = await api.put(`/users/${id}`, payload);
    return response.data?.data || response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const followUser = async (userId) => {
  try {
    const response = await api.put(`/users/${userId}/follow`);
    return response.data?.data || response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const searchUsers = async (query) => {
  try {
    const response = await api.get("/users/search", { params: { q: query } });
    return response.data.data || response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};