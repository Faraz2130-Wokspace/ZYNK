import api from "./api.js";

export const getMessages = async (userId) => {
  try {
    const response = await api.get(`/messages/${userId}`);
    return response.data.data || response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const sendMessage = async (receiverId, text) => {
  try {
    const response = await api.post("/messages", { receiverId, text });
    return response.data.data || response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

