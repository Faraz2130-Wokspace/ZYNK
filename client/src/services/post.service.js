import api from "./api.js";

export const createPostRequest = async (payload) => {
  // CRITICAL FIX: Explicitly set headers for massive file uploads and disable timeout
  const response = await api.post("/posts", payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    timeout: 0, // 0 = No timeout. Prevents the upload from aborting halfway through!
  });
  return { ...response, data: response.data?.data || response.data };
};

export const getPostsRequest = async (params) => {
  const response = await api.get("/posts", { params });
  return { ...response, data: response.data?.data || response.data };
};

export const getPosts = async (params = {}) => {
  try {
    const response = await api.get("/posts", { params });
    return response.data?.data || response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Backward compatible alias
export const getFeedRequest = async (params) => {
  const response = await api.get("/posts", { params });
  return { ...response, data: response.data?.data || response.data };
};

export const likePostRequest = (id) => api.put(`/posts/like/${id}`);

export const commentPostRequest = (id, payload) =>
  api.post(`/posts/comment/${id}`, payload);

export const deletePost = async (postId) => {
  try {
    const response = await api.delete(`/posts/${postId}`);
    return response.data?.data || response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const searchPosts = async (query) => {
  try {
    const response = await api.get("/posts/search", { params: { q: query } });
    return response.data.data || response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deletePostRequest = async (postId) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`http://localhost:5001/api/posts/${postId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error("Failed to delete post");
  return response.json();
};