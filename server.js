const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", // allow all for testing
    methods: ["GET", "POST"]
  }
});

// When client connects
io.on("connection", (socket) => {
  console.log("A user connected: " + socket.id);

  // Send message to specific user
  socket.on("call-user", (data) => {
    io.to(data.to).emit("incoming-call", {
      from: data.from,
      offer: data.offer,
    });
  });

  // Send answer to caller
  socket.on("answer-call", (data) => {
    io.to(data.to).emit("call-answered", {
      answer: data.answer,
    });
  });

  // Ice candidates forwarding
  socket.on("ice-candidate", (data) => {
    io.to(data.to).emit("ice-candidate", data.candidate);
  });

  // Disconnect event
  socket.on("disconnect", () => {
    console.log("User disconnected: " + socket.id);
  });
});

// Server listen on Render PORT env
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("Socket server running on port " + PORT);
});
