const { io } = require("socket.io-client");

const tarunClient = io("http://localhost:5000");
const jatinClient = io("http://localhost:5000");

tarunClient.on("connect", () => {
  tarunClient.emit("join_channel", { channel: "dev-ops", username: "Tarun" });

  setTimeout(() => {
    tarunClient.emit("send_message", {
      channel: "dev-ops",
      author: "Tarun",
      text: "Hey Jatin, JWT middleware and note routes are live."
    });
  }, 300);
});

jatinClient.on("connect", () => {
  jatinClient.emit("join_channel", { channel: "dev-ops", username: "Jatin" });

  setTimeout(() => {
    jatinClient.emit("send_message", {
      channel: "dev-ops",
      author: "Jatin",
      text: "Awesome, verifying real-time Socket.IO events now!"
    });
  }, 600);
});

setTimeout(() => {
  tarunClient.emit("send_message", {
    channel: "dev-ops",
    author: "Tarun",
    text: "Channel sync confirmed with zero latency."
  });
}, 950);

setTimeout(() => {
  tarunClient.disconnect();
  jatinClient.disconnect();
  console.log("[Test] Real-time chat simulation completed.");
  process.exit(0);
}, 1600);
