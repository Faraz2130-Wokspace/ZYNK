import api from "./api";

// Helper to grab your ID so the backend knows who is sending the message
const getMyId = () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  return user._id || user.id;
};

export const getMessages = async (userId) => {
  try {
    const myId = getMyId();
    // Pass our ID in the URL so backend knows whose chat history to fetch
    const res = await api.get(`/messages/${userId}?senderId=${myId}`);
    return res.data;
  } catch (error) {
    console.error("Error fetching messages:", error);
    return [];
  }
};

// Added 'media' to the parameters
export const sendMessage = async (receiverId, text, media = null, postShare = null) => {
  try {
    // Inject our ID and the new media object directly into the body payload
    const payload = { text, senderId: getMyId(), media };
    if (postShare) payload.postShare = postShare;
    
    const res = await api.post(`/messages/send/${receiverId}`, payload);
    return res.data;
  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
};