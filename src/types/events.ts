export interface JoinPayload {
  username: string;
}

export interface MessagePayload {
  text: string;
}

export interface ErrorPayload {
  code: string;
  message: string;
}

export interface JoinedPayload {
  username: string;
  partner?: { username: string };
}

export interface UserJoinedPayload {
  username: string;
}

export interface UserLeftPayload {
  username: string;
}

export interface MessageEventPayload {
  username: string;
  text: string;
  timestamp: number;
}

export interface TypingPayload {
  username: string;
}

export interface ClientToServerEvents {
  join: (payload: JoinPayload) => void;
  message: (payload: MessagePayload) => void;
  typing_start: () => void;
  typing_stop: () => void;
}

export interface ServerToClientEvents {
  error: (payload: ErrorPayload) => void;
  joined: (payload: JoinedPayload) => void;
  user_joined: (payload: UserJoinedPayload) => void;
  user_left: (payload: UserLeftPayload) => void;
  message: (payload: MessageEventPayload) => void;
  typing_start: (payload: TypingPayload) => void;
  typing_stop: (payload: TypingPayload) => void;
}

export interface SocketData {
  username?: string;
}
