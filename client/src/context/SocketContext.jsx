import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    console.log("🔍 1. Raw LocalStorage:", storedUser); 
    
    const user = storedUser ? JSON.parse(storedUser) : null;
    const userId = user?._id || user?.id; // Added a fallback just in case!
    
    console.log("🔍 2. Extracted User ID:", userId);

    if (userId) {
      console.log("🚀 3. Attempting Socket Connection...");
      const newSocket = io(
        import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5001",
        {
          query: { userId },
          withCredentials: true,
        }
      );

      newSocket.on("onlineUsers", (users) => {
        console.log("💡 4. Received Online Users from Backend:", users);
        setOnlineUsers(users);
      });

      setSocket(newSocket);

      return () => newSocket.disconnect();
    } else {
      console.log("❌ NO USER ID FOUND. Socket connection aborted.");
    }
  }, []);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};

