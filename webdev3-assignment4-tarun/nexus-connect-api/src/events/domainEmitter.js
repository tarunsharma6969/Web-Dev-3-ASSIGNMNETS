const EventEmitter = require("events");

class DomainEventEmitter extends EventEmitter {}

const domainEmitter = new DomainEventEmitter();

domainEmitter.on("auth:registered", ({ username, email, role }) => {
  console.log(`[EventLog] New account created -> ${username} <${email}> | Role: ${role}`);
});

domainEmitter.on("auth:authenticated", ({ username, userId }) => {
  console.log(`[EventLog] Session token issued -> ${username} (ID: ${userId})`);
});

domainEmitter.on("note:saved", ({ title, ownerId, priority }) => {
  console.log(`[EventLog] Note created -> "${title}" [Priority: ${priority}] by User ${ownerId}`);
});

domainEmitter.on("note:removed", ({ noteId, actorId }) => {
  console.log(`[EventLog] Note deleted -> ID ${noteId} by User ${actorId}`);
});

domainEmitter.on("socket:message", ({ channel, author, text }) => {
  console.log(`[Channel:${channel}] ${author}: ${text}`);
});

module.exports = domainEmitter;
