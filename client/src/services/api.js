import axios from "axios";

const api = axios.create({
  // HARDCODE 5050 to match your running server
  baseURL: "http://localhost:5001/api",
  withCredentials: true, // Crucial for CORS
});

export default api;