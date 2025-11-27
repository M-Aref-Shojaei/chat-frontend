export type ChatEvent = {
  type: "message" | "system";
  content: string;
  timestamp: string;
  user?: string | null;
};

export type ConnectionStatus = "connecting" | "connected" | "disconnected";
