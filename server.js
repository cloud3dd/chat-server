import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", // allow all origins for now
  }
});

let users = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Register user
  socket.on("register", (username) => {
    users[username] = socket.id;
    console.log(`${username} registered`);
  });

  // Global chat (AskFragment)
  socket.on("globalMessage", (msg) => {
    io.emit("globalMessage", msg);
  });

  // Private chat (ChatFragment)
  socket.on("privateMessage", ({ to, msg }) => {
    if (users[to]) {
      io.to(users[to]).emit("privateMessage", { from: socket.id, msg });
    }
  });

  // WebRTC signaling
  socket.on("offer", ({ to, offer }) => {
    if (users[to]) io.to(users[to]).emit("offer", { from: socket.id, offer });
  });

  socket.on("answer", ({ to, answer }) => {
    if (users[to]) io.to(users[to]).emit("answer", { from: socket.id, answer });
  });

  socket.on("ice-candidate", ({ to, candidate }) => {
    if (users[to]) io.to(users[to]).emit("ice-candidate", { from: socket.id, candidate });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    for (let u in users) {
      if (users[u] === socket.id) delete users[u];
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
