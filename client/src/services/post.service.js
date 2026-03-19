import api from "./api.js";

export const createPostRequest = (payload) => api.post("/posts", payload);

export const getPostsRequest = (params) => api.get("/posts", { params });

// Backward compatible alias
export const getFeedRequest = (params) => api.get("/posts", { params });

export const likePostRequest = (id) => api.put(`/posts/like/${id}`);

export const commentPostRequest = (id, payload) =>
  api.post(`/posts/comment/${id}`, payload);

