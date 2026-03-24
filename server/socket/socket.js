const { Server } = require("socket.io");

const userSocketMap = {}; 

const initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:5173", // Your React frontend URL
      methods: ["GET", "POST"],
      credentials: true, // <--- THIS IS THE MAGIC FIX FOR THE RED ERROR!
    },
  });

  io.on("connection", (socket) => {
    console.log("🟢 A user connected:", socket.id);

    const userId = socket.handshake.query.userId;
    
    if (userId && userId !== "undefined" && userId !== "null") {
      userSocketMap[userId] = socket.id;
      // MATCHED WITH FRONTEND: Emitting "onlineUsers" instead of "getOnlineUsers"
      io.emit("onlineUsers", Object.keys(userSocketMap));
    }

    socket.on("sendMessage", ({ receiverId, message }) => {
      const receiverSocketId = userSocketMap[receiverId];
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("newMessage", message);
      }
    });

    socket.on("disconnect", () => {
      console.log("🔴 User disconnected:", socket.id);
      if (userId) {
        delete userSocketMap[userId];
        // MATCHED WITH FRONTEND
        io.emit("onlineUsers", Object.keys(userSocketMap));
      }
    });
  });

  return io;
};

module.exports = { initSocket, userSocketMap };