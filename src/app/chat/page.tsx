"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { MessageList } from "../components/message-list";
import { StatusBadge } from "../components/status-badge";
import type { ChatEvent, ConnectionStatus } from "../types/chat";
import { readUsername, writeUsername } from "../utils/user";

const WS_BASE = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000/ws";
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const buildGuestName = () => `guest-${Math.floor(Math.random() * 900 + 100)}`;

function useChat(initialName: string, onMessage?: (event: ChatEvent) => void) {
  const initialNameRef = useRef(initialName);
  const [username, setUsername] = useState(initialName);
  const [messages, setMessages] = useState<ChatEvent[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState("");
  const [socketVersion, setSocketVersion] = useState(0);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadHistory = async () => {
      try {
        const response = await fetch(`${API_BASE}/history`);
        if (!response.ok) throw new Error("Could not load history");
        const data = (await response.json()) as ChatEvent[];
        if (!cancelled) setMessages(data);
      } catch (err) {
        console.error(err);
        if (!cancelled)
          setError("Unable to fetch chat history. The API might be offline.");
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    };

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const safeName =
      username.trim() || initialNameRef.current || buildGuestName();
    writeUsername(safeName);
  }, [username]);

  useEffect(() => {
    setStatus("connecting");
    setError("");
    const socket = new WebSocket(
      `${WS_BASE}?username=${encodeURIComponent(username || "Guest")}`
    );
    socketRef.current = socket;

    socket.onopen = () => setStatus("connected");
    socket.onclose = () => setStatus("disconnected");
    socket.onerror = () => setError("WebSocket error. Please retry.");

    socket.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as ChatEvent;
        if (!parsed?.type || !parsed.timestamp) return;
        onMessage?.(parsed);
        setMessages((prev) => [...prev, parsed]);
      } catch (err) {
        console.error("Failed to parse message", err);
      }
    };

    return () => {
      socket.close();
    };
  }, [username, socketVersion, onMessage]);

  const sendMessage = useCallback(
    (content: string) => {
      const message = content.trim();
      const socket = socketRef.current;
      const isOpen = socket && socket.readyState === WebSocket.OPEN;

      if (!message || !socket || !isOpen) {
        setError("You are not connected. Wait a moment or reload.");
        return false;
      }

      socket.send(
        JSON.stringify({ user: username || "Guest", content: message })
      );
      return true;
    },
    [username]
  );

  const reconnect = useCallback(() => {
    socketRef.current?.close();
    setSocketVersion((value) => value + 1);
  }, []);

  return {
    username,
    setUsername,
    messages,
    status,
    loadingHistory,
    error,
    sendMessage,
    reconnect,
  };
}

export default function ChatPage() {
  const initialName = useMemo(() => readUsername() ?? buildGuestName(), []);
  const router = useRouter();
  const chimeRef = useRef<HTMLAudioElement | null>(null);

  const handleIncoming = useCallback(() => {
    const audio = chimeRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    const promise = audio.play();
    if (promise?.catch) promise.catch(() => {});
  }, []);

  const {
    username,
    setUsername,
    messages,
    status,
    loadingHistory,
    error,
    sendMessage,
    reconnect,
  } = useChat(initialName, handleIncoming);

  const [draft, setDraft] = useState("");

  const handleLogout = () => {
    writeUsername("");
    setUsername(buildGuestName());
    router.push("/login");
  };

  const handleSend = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    const sent = sendMessage(draft);
    if (sent) setDraft("");
  };

  return (
    <div className="min-h-screen px-4 py-10 text-slate-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <audio ref={chimeRef} src="/notify.wav" preload="auto" className="hidden" />
        <header className="rounded-3xl border border-amber-900/40 bg-[#111520]/90 p-6 shadow-lg shadow-amber-900/30 backdrop-blur">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.35em] text-amber-400">
                Golden Aid Chat
              </p>
              <h1 className="text-3xl font-semibold text-amber-50">
                Real-time chat powered by FastAPI + Next.js
              </h1>
              <p className="max-w-3xl text-sm text-slate-300">
                Send messages instantly through a WebSocket bridge. Open this
                page in multiple tabs or devices to see live updates.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl border border-amber-900/40 bg-[#0c1018] px-3 py-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/20 text-amber-200 font-semibold">
                  {username.slice(0, 1).toUpperCase()}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-amber-50">
                    {username || "Guest"}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    Signed in
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="rounded-xl border border-amber-900/40 bg-[#0c1018] px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-200 transition hover:border-amber-500 hover:text-amber-100"
              >
                Logout
              </button>
              <StatusBadge status={status} />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-300"></div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[2fr,1fr]">
          <section className="flex h-[70vh] flex-col overflow-hidden rounded-3xl border border-amber-900/40 bg-[#0f131c]/90 shadow-lg shadow-amber-900/20 backdrop-blur">
            <div className="flex items-center justify-between border-b border-amber-900/30 px-5 py-3">
              <div className="flex items-center gap-3 text-sm text-slate-200">
                <span className="relative inline-flex h-2.5 w-2.5 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400/60 opacity-30" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-500" />
                </span>
                Live room
              </div>
              <div className="text-xs text-slate-500">
                {messages.length} messages
              </div>
            </div>

            <MessageList
              messages={messages}
              username={username}
              isLoading={loadingHistory}
            />

            <form
              onSubmit={handleSend}
              className="border-t border-amber-900/30 bg-[#0f131c]/90 px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <input
                  aria-label="Message"
                  className="h-12 flex-1 rounded-2xl border border-amber-900/30 bg-[#0c1018] px-4 text-amber-50 outline-none ring-2 ring-transparent transition-all focus:ring-amber-400"
                  placeholder="Say something helpful…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <button
                  type="submit"
                  className="flex h-12 items-center gap-2 rounded-2xl bg-amber-500 px-5 text-sm font-semibold text-amber-950 transition hover:translate-y-[-1px] hover:shadow-lg hover:shadow-amber-500/40 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  disabled={!draft.trim()}
                >
                  Send
                  <span aria-hidden>↗</span>
                </button>
              </div>
            </form>
          </section>

          <aside className="flex flex-col gap-4 rounded-3xl border border-amber-900/40 bg-[#111520]/90 p-5 shadow-lg shadow-amber-900/20 backdrop-blur">
            <button
              onClick={reconnect}
              className="inline-flex items-center justify-center rounded-xl border border-amber-900/40 bg-[#0c1018] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-amber-300 transition hover:border-amber-500 hover:text-amber-200"
            >
              Refresh connection
            </button>

            {error && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-900/30 px-3 py-2 text-xs text-rose-100">
                {error}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
