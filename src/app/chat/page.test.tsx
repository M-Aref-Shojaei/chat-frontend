'use client';

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ChatPage from "./page";
import { writeUsername } from "../utils/user";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("../utils/user", () => ({
  readUsername: jest.fn(() => "stored-user"),
  writeUsername: jest.fn(),
}));

const mockFetch = jest.fn();

class MockWebSocket {
  static instances: MockWebSocket[] = [];
  static OPEN = 1;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  readyState = 1;
  sent: string[] = [];
  url: string;

  constructor(url: string) {
    this.url = url;
    MockWebSocket.instances.push(this);
    setTimeout(() => this.onopen?.(), 0);
  }

  send(payload: string) {
    this.sent.push(payload);
  }

  close() {
    this.readyState = 3;
    this.onclose?.();
  }
}

describe("ChatPage", () => {
  const push = jest.fn();

  beforeAll(() => {
    // @ts-expect-error override global
    global.WebSocket = MockWebSocket;
  });

  beforeEach(() => {
    const useRouter = jest.requireMock("next/navigation").useRouter as jest.Mock;
    useRouter.mockReturnValue({ push });
    push.mockReset();
    jest.mocked(writeUsername).mockReset();
    MockWebSocket.instances.length = 0;
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    // @ts-expect-error override global
    global.fetch = mockFetch;
  });

  it("shows connection status and sends messages over websocket", async () => {
    render(<ChatPage />);

    // Wait for the socket to connect and UI to update.
    await screen.findByText(/connected/i);
    expect(MockWebSocket.instances[0]?.url).toContain("/ws?username=stored-user");

    const input = screen.getByLabelText(/message/i);
    await userEvent.type(input, "Hello world");
    await userEvent.click(screen.getByRole("button", { name: /send/i }));

    await waitFor(() => {
      expect(MockWebSocket.instances[0]?.sent[0]).toContain("Hello world");
    });
  });

  it("logs out and redirects to login", async () => {
    render(<ChatPage />);
    await screen.findByText(/connected/i);

    await userEvent.click(screen.getByRole("button", { name: /logout/i }));
    expect(push).toHaveBeenCalledWith("/login");
    expect(writeUsername).toHaveBeenCalledWith("");
  });
});
