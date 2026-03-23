import api from "./api.js";

export async function getMessages(userId) {
  try {
    const res = await api.get(`/messages/${userId}`);
    return res.data?.data || res.data || [];
  } catch {
    return [];
  }
}

// text and/or postShare — either can be present
export async function sendMessage(receiverId, text = "", postShare = null) {
  const payload = { receiverId, text };
  if (postShare) payload.postShare = postShare;
  const res = await api.post("/messages", payload);
  return res.data?.data || res.data;
}