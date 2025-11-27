import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";

import LoginPage from "./page";
import { readUsername, writeUsername } from "../utils/user";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("../utils/user");

describe("LoginPage", () => {
  const push = jest.fn();
  const mockedReadUsername = jest.mocked(readUsername);
  const mockedWriteUsername = jest.mocked(writeUsername);

  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push });
    push.mockReset();
    mockedReadUsername.mockReset();
    mockedWriteUsername.mockReset();
  });

  it("prefills stored username and navigates on submit", async () => {
    mockedReadUsername.mockReturnValue("saved-user");
    render(<LoginPage />);

    const input = screen.getByLabelText(/display name/i);
    expect(input).toHaveValue("saved-user");

    await userEvent.clear(input);
    await userEvent.type(input, "new-handle");
    await userEvent.click(screen.getByRole("button", { name: /enter chat/i }));

    expect(mockedWriteUsername).toHaveBeenCalledWith("new-handle");
    expect(push).toHaveBeenCalledWith("/chat");
  });
});
