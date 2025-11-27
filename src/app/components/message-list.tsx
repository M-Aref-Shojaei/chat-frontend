'use client';

import { useEffect, useRef } from "react";

import type { ChatEvent } from "../types/chat";
import { formatTime } from "../utils/time";

type Props = {
  messages: ChatEvent[];
  username: string;
  isLoading: boolean;
};

export function MessageList({ messages, username, isLoading }: Props) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-pulse rounded-full border border-slate-800 bg-slate-800/50 px-4 py-2 text-sm text-slate-300">
          Loading history…
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
      {messages.map((message, index) => {
        const isSelf = message.user && message.user === username;
        const isSystem = message.type === "system";
        const alignment = isSystem ? "items-center" : isSelf ? "items-end" : "items-start";
        const bubbleColor = isSystem
          ? "bg-slate-800/50 text-slate-300"
          : isSelf
            ? "bg-cyan-400 text-slate-950"
            : "bg-slate-800 text-slate-50";

        return (
          <div key={`${message.timestamp}-${index}`} className={`flex flex-col ${alignment} gap-1`}>
            {!isSystem && (
              <span className="text-xs uppercase tracking-[0.08em] text-slate-400">{message.user ?? "Guest"}</span>
            )}
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-lg shadow-black/20 ${bubbleColor}`}>
              {message.content}
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{formatTime(message.timestamp)}</span>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
