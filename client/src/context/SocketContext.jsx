import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;
    const userId = user?._id;

    if (userId) {
      const newSocket = io(
        import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5001",
        {
          query: { userId },
          withCredentials: true,
        }
      );

      newSocket.on("onlineUsers", (users) => {
        setOnlineUsers(users);
      });

      setSocket(newSocket);

      return () => newSocket.disconnect();
    }
  }, []);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};

