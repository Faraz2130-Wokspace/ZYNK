import api from "./api.js";

export const getUserRequest = (id) => api.get(`/users/${id}`);

