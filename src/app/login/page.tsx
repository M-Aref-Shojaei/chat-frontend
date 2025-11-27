'use client';

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { readUsername, writeUsername } from "../utils/user";

const buildGuestName = () => `guest-${Math.floor(Math.random() * 900 + 100)}`;

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState(() => readUsername() ?? "");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim() || buildGuestName();
    writeUsername(trimmed);
    setName(trimmed);
    router.push("/chat");
  };

  return (
    <div className="min-h-screen px-4 py-16 text-amber-50">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 rounded-3xl border border-amber-900/40 bg-[#111520]/90 p-10 shadow-lg shadow-amber-900/20 backdrop-blur">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.35em] text-amber-400">Golden Aid Chat</p>
          <h1 className="text-4xl font-semibold text-amber-50">Jump into the room</h1>
          <p className="text-sm text-slate-200">
            Pick a handle so others know who is speaking. You can change it later inside the chat.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-amber-100" htmlFor="username">
            Display name
          </label>
          <input
            id="username"
            name="username"
            className="h-12 w-full rounded-2xl border border-amber-900/30 bg-[#0c1018] px-4 text-amber-50 outline-none ring-2 ring-transparent transition focus:ring-amber-400"
            placeholder="e.g. lunar-helper"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button
            type="submit"
            className="mt-2 inline-flex h-12 items-center justify-center rounded-2xl bg-amber-500 px-6 text-sm font-semibold uppercase tracking-[0.16em] text-amber-950 transition hover:-translate-y-[1px] hover:shadow-lg hover:shadow-amber-500/40 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            Enter chat
          </button>
        </form>

        <div className="rounded-2xl border border-amber-900/30 bg-[#0c1018] p-4 text-sm text-slate-200">
          <p className="font-semibold text-amber-50">What happens next?</p>
          <ul className="mt-2 space-y-2 text-slate-300">
            <li>• We save your handle locally so it auto-fills next time.</li>
            <li>• The chat page opens a WebSocket to the FastAPI backend.</li>
            <li>• Open multiple tabs to see messages arrive instantly.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
