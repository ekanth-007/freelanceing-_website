import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "./LoginPage.jsx";

const mockLogin = vi.fn();

vi.mock("../auth/AuthContext.jsx", () => ({
  useAuth: () => ({
    admin: null,
    ready: true,
    login: mockLogin,
  }),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("toggles password visibility when the eye icon is clicked", () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toHaveAttribute("type", "password");

    const toggleButton = screen.getByRole("button", { name: "Show password" });
    expect(toggleButton).toBeInTheDocument();

    fireEvent.click(toggleButton);

    expect(passwordInput).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));

    expect(passwordInput).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Show password" })).toBeInTheDocument();
  });

  it("submits credentials and calls login", async () => {
    mockLogin.mockResolvedValueOnce({ id: "admin-1", forcePasswordChange: false });

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "admin@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "supersecret" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Sign in/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: "admin@example.com",
        password: "supersecret",
      });
    });
  });

  it("shows error only on email field when email is invalid", async () => {
    mockLogin.mockRejectedValueOnce({
      response: { data: { errorCode: "INVALID_EMAIL", message: "Invalid email address." } },
    });

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    const emailInput = screen.getByLabelText("Email address");
    const passwordInput = screen.getByLabelText("Password");
    fireEvent.change(emailInput, { target: { value: "wrong@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "somepassword" } });
    fireEvent.click(screen.getByRole("button", { name: /Sign in/i }));

    expect(await screen.findByText("Invalid email address.")).toBeInTheDocument();
    expect(emailInput.className).toContain("input-error");
    expect(passwordInput.className).not.toContain("input-error");
    expect(screen.queryByText("Invalid password.")).not.toBeInTheDocument();
  });

  it("shows error only on password field when password is invalid", async () => {
    mockLogin.mockRejectedValueOnce({
      response: { data: { errorCode: "INVALID_PASSWORD", message: "Invalid password." } },
    });

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    const emailInput = screen.getByLabelText("Email address");
    const passwordInput = screen.getByLabelText("Password");
    fireEvent.change(emailInput, { target: { value: "admin@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
    fireEvent.click(screen.getByRole("button", { name: /Sign in/i }));

    expect(await screen.findByText("Invalid password.")).toBeInTheDocument();
    expect(passwordInput.className).toContain("input-error");
    expect(emailInput.className).not.toContain("input-error");
    expect(screen.queryByText("Invalid email address.")).not.toBeInTheDocument();
  });

  it("displays server error alert when a generic login error occurs", async () => {
    mockLogin.mockRejectedValueOnce({
      response: { data: { message: "Too many auth requests. Please wait." } },
    });

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "admin@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrongpassword" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Sign in/i }));

    const errorAlert = await screen.findByRole("alert");
    expect(errorAlert).toHaveTextContent("Too many auth requests. Please wait.");
  });
});
