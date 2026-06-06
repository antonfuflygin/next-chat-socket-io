import type { Server, Socket } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  SocketData,
} from "./types/events.js";

type ChatServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  SocketData
>;

type ChatSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  SocketData
>;

const MAX_CLIENTS = 2;

const users = new Map<string, { username: string }>();

function emitError(socket: ChatSocket, code: string, message: string): void {
  socket.emit("error", { code, message });
}

function requireJoined(socket: ChatSocket): string | null {
  const username = socket.data.username;
  if (!username) {
    emitError(socket, "NOT_JOINED", "You must join before performing this action");
    return null;
  }
  return username;
}

export function setupChat(io: ChatServer): void {
  io.on("connection", (socket: ChatSocket) => {
    socket.on("join", ({ username }) => {
      const trimmed = username.trim();
      if (!trimmed) {
        emitError(socket, "INVALID_USERNAME", "Username must not be empty");
        return;
      }

      if (users.size >= MAX_CLIENTS) {
        emitError(socket, "ROOM_FULL", "Chat room is full");
        socket.disconnect(true);
        return;
      }

      users.set(socket.id, { username: trimmed });
      socket.data.username = trimmed;

      const partnerEntry = [...users.entries()].find(
        ([id]) => id !== socket.id,
      );
      const partner = partnerEntry
        ? { username: partnerEntry[1].username }
        : undefined;

      socket.emit("joined", { username: trimmed, partner });
      socket.broadcast.emit("user_joined", { username: trimmed });
    });

    socket.on("message", ({ text }) => {
      const username = requireJoined(socket);
      if (!username) return;

      const trimmed = text.trim();
      if (!trimmed) {
        emitError(socket, "INVALID_MESSAGE", "Message must not be empty");
        return;
      }

      const payload = {
        username,
        text: trimmed,
        timestamp: Date.now(),
      };
      socket.emit("message", payload);
      socket.broadcast.emit("message", payload);
    });

    socket.on("typing_start", () => {
      const username = requireJoined(socket);
      if (!username) return;

      socket.broadcast.emit("typing_start", { username });
    });

    socket.on("typing_stop", () => {
      const username = requireJoined(socket);
      if (!username) return;

      socket.broadcast.emit("typing_stop", { username });
    });

    socket.on("disconnect", () => {
      const entry = users.get(socket.id);
      if (!entry) return;

      users.delete(socket.id);
      socket.broadcast.emit("user_left", { username: entry.username });
    });
  });
}
