require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const app = require("./src/app");
const connectDatabase = require("./src/config/database");
const domainEmitter = require("./src/events/domainEmitter");

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

io.use((socket, next) => {
  const token =
    socket.handshake.auth?.token ||
    socket.handshake.headers?.authorization?.split(" ")[1];

  if (!token) return next();

  try {
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    return next(new Error("Socket authentication failed: invalid JWT"));
  }
});

io.on("connection", (socket) => {
  const defaultChannel = "lobby";
  socket.join(defaultChannel);
  socket.data.channel = defaultChannel;
  socket.data.username = socket.user?.username || `Guest_${socket.id.slice(0, 5)}`;

  console.log(`[Socket] Client connected: ${socket.data.username} (${socket.id})`);

  socket.on("join_channel", ({ channel, username } = {}) => {
    const targetChannel = (channel || "lobby").trim();
    if (username) {
      socket.data.username = username.trim();
    }

    if (socket.data.channel && socket.data.channel !== targetChannel) {
      socket.leave(socket.data.channel);
    }

    socket.join(targetChannel);
    socket.data.channel = targetChannel;

    console.log(`[Socket] ${socket.data.username} switched to #${targetChannel}`);
    io.to(targetChannel).emit("channel_notice", {
      channel: targetChannel,
      notice: `${socket.data.username} joined #${targetChannel}`,
      timestamp: new Date().toISOString()
    });
  });

  socket.on("typing", ({ channel, isTyping } = {}) => {
    const targetChannel = (channel || socket.data.channel || "lobby").trim();
    socket.to(targetChannel).emit("user_typing", {
      channel: targetChannel,
      username: socket.data.username,
      isTyping: Boolean(isTyping)
    });
  });

  socket.on("send_message", (payload = {}) => {
    const channel = (payload.channel || socket.data.channel || "lobby").trim();
    const author = (payload.author || socket.data.username).trim();
    const text = payload.text?.trim();

    if (!text) return;

    domainEmitter.emit("socket:message", { channel, author, text });

    io.to(channel).emit("receive_message", {
      channel,
      author,
      text,
      sentAt: new Date().toISOString()
    });
  });

  socket.on("disconnect", () => {
    console.log(`[Socket] Client disconnected: ${socket.data.username} (${socket.id})`);
  });
});

const PORT = process.env.PORT || 5000;

connectDatabase().then(() => {
  server.listen(PORT, () => {
    console.log(`[Server] NexusConnect API running at http://localhost:${PORT}`);
  });
});
