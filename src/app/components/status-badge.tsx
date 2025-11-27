'use client';

import type { ConnectionStatus } from "../types/chat";

export function StatusBadge({ status }: { status: ConnectionStatus }) {
  const color =
    status === "connected"
      ? "bg-emerald-400/80 text-emerald-950"
      : status === "connecting"
        ? "bg-amber-300/80 text-amber-950"
        : "bg-rose-400/80 text-rose-950";

  const label =
    status === "connected"
      ? "Connected"
      : status === "connecting"
        ? "Connecting"
        : "Disconnected";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] ${color}`}>
      {label}
    </span>
  );
}
