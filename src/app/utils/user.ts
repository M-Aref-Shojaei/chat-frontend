const USERNAME_KEY = "golden-chat-username";

export function readUsername(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(USERNAME_KEY);
}

export function writeUsername(value: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USERNAME_KEY, value);
}
