import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import AdminLayout from "./AdminLayout.jsx";
import { ToastProvider } from "./ui.jsx";
import { apiClient, getAccessToken } from "../lib/api.js";

const mockLogout = vi.fn(() => Promise.resolve());

vi.mock("../auth/AuthContext.jsx", () => ({
  useAuth: () => ({
    admin: { id: "admin-1", name: "Eknath Admin", email: "admin@local.test" },
    logout: mockLogout,
  }),
}));

vi.mock("../lib/api.js", () => ({
  apiClient: {
    get: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
  getAccessToken: vi.fn(() => null),
}));

const initialNotifications = [
  {
    id: "n-1",
    type: "INQUIRY_CONTACT",
    title: "New contact message from Priya",
    message: "INQ-0001 · priya@example.com",
    tone: "info",
    link: "/admin/inquiries?status=NEW",
    read: false,
    createdAt: new Date(Date.now() - 120_000).toISOString(),
  },
  {
    id: "n-2",
    type: "PAYMENT_RECEIVED",
    title: "Payment received: INR 8000",
    message: "For invoice INV-0001 via UPI",
    tone: "success",
    link: "/admin/finance",
    read: true,
    createdAt: new Date(Date.now() - 3_600_000).toISOString(),
  },
];

function renderAdminLayout() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter initialEntries={["/admin"]}>
          <Routes>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<div>Admin Home Stub</div>} />
              <Route path="inquiries" element={<div>Inquiries Page Stub</div>} />
              <Route path="finance" element={<div>Finance Page Stub</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe("AdminLayout Notification Center", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    getAccessToken.mockReturnValue(null);

    apiClient.get.mockImplementation((url) => {
      if (url.startsWith("/admin/notifications")) {
        return Promise.resolve({
          data: {
            data: {
              items: initialNotifications.map((item) => ({ ...item })),
              unreadCount: 1,
            },
          },
        });
      }
      if (url.startsWith("/admin/invoices")) {
        return Promise.resolve({
          data: {
            data: { totalElements: 2, content: [] },
          },
        });
      }
      return Promise.resolve({ data: { data: null } });
    });

    apiClient.patch.mockImplementation((url) => {
      if (url === "/admin/notifications/read-all") {
        return Promise.resolve({ data: { data: { modifiedCount: 1, unreadCount: 0 } } });
      }
      if (url === "/admin/notifications/n-1/read") {
        return Promise.resolve({
          data: {
            data: {
              item: { ...initialNotifications[0], read: true, readAt: new Date().toISOString() },
              unreadCount: 0,
            },
          },
        });
      }
      return Promise.resolve({ data: { data: null } });
    });

    apiClient.delete.mockImplementation((url) => {
      if (url === "/admin/notifications/clear-read") {
        return Promise.resolve({ data: { data: { deletedCount: 1, unreadCount: 1 } } });
      }
      if (url === "/admin/notifications/n-1") {
        return Promise.resolve({ data: { data: { deletedId: "n-1", unreadCount: 0 } } });
      }
      return Promise.resolve({ data: { data: null } });
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("shows unread count, opens dropdown, filters unread items, and closes on Escape", async () => {
    renderAdminLayout();

    const bellButton = screen.getByRole("button", { name: "View notifications" });
    await waitFor(() => {
      expect(bellButton).toHaveTextContent("1");
    });

    fireEvent.click(bellButton);

    expect(await screen.findByText("New contact message from Priya")).toBeInTheDocument();
    expect(screen.getByText("Payment received: INR 8000")).toBeInTheDocument();
    expect(screen.getByText(/2 overdue invoices — view Finance/i)).toBeInTheDocument();
    expect(screen.getByText("Auto")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Unread" }));
    expect(screen.getByText("New contact message from Priya")).toBeInTheDocument();
    expect(screen.queryByText("Payment received: INR 8000")).not.toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByText("New contact message from Priya")).not.toBeInTheDocument();
    });
  });

  it("marks a single notification as read when clicked and navigates to its link", async () => {
    renderAdminLayout();

    const bellButton = screen.getByRole("button", { name: "View notifications" });
    await waitFor(() => {
      expect(bellButton).toHaveTextContent("1");
    });

    fireEvent.click(bellButton);
    fireEvent.click(await screen.findByText("New contact message from Priya"));

    await waitFor(() => {
      expect(apiClient.patch).toHaveBeenCalledWith("/admin/notifications/n-1/read");
      expect(screen.getByText("Inquiries Page Stub")).toBeInTheDocument();
    });
  });

  it("deletes a single item, marks all read, and clears read notifications", async () => {
    renderAdminLayout();

    const bellButton = screen.getByRole("button", { name: "View notifications" });
    await waitFor(() => {
      expect(bellButton).toHaveTextContent("1");
    });

    fireEvent.click(bellButton);
    const deleteButtons = await screen.findAllByRole("button", { name: "Delete notification" });
    fireEvent.click(deleteButtons[0]);
    await waitFor(() => {
      expect(apiClient.delete).toHaveBeenCalledWith("/admin/notifications/n-1");
      expect(screen.queryByText("New contact message from Priya")).not.toBeInTheDocument();
    });

    // Clear the remaining read notification
    fireEvent.click(screen.getByRole("button", { name: /Clear/i }));
    await waitFor(() => {
      expect(apiClient.delete).toHaveBeenCalledWith("/admin/notifications/clear-read");
      expect(screen.getByText("All caught up — no notifications yet.")).toBeInTheDocument();
    });
  });

  it("marks all notifications as read when Read all is clicked", async () => {
    renderAdminLayout();

    const bellButton = screen.getByRole("button", { name: "View notifications" });
    await waitFor(() => {
      expect(bellButton).toHaveTextContent("1");
    });

    fireEvent.click(bellButton);
    fireEvent.click(await screen.findByRole("button", { name: /Read all/i }));
    await waitFor(() => {
      expect(apiClient.patch).toHaveBeenCalledWith("/admin/notifications/read-all");
      expect(bellButton).not.toHaveTextContent("1");
    });
  });

  it("delivers live SSE notifications, marks status Live, increments badge, and pops a toast", async () => {
    getAccessToken.mockReturnValue("test-access-token");
    const encoder = new globalThis.TextEncoder();
    const livePayload = {
      id: "n-live",
      type: "INQUIRY_QUOTE",
      title: "New quote request from Rohan",
      message: "INQ-0002 · Business Website · INR 8000",
      tone: "info",
      link: "/admin/inquiries?status=NEW",
      read: false,
      createdAt: new Date().toISOString(),
    };

    const sseBody = new globalThis.ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode('event: connected\ndata: {"ok":true}\n\n'));
        setTimeout(() => {
          controller.enqueue(
            encoder.encode(`event: notification\ndata: ${JSON.stringify(livePayload)}\n\n`),
          );
        }, 20);
      },
    });

    globalThis.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        body: sseBody,
      }),
    );

    renderAdminLayout();

    const bellButton = screen.getByRole("button", { name: "View notifications" });
    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        "/api/v1/admin/notifications/stream",
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer test-access-token",
          }),
        }),
      );
    });

    await waitFor(() => {
      expect(bellButton).toHaveTextContent("2");
      expect(screen.getByText("New quote request from Rohan")).toBeInTheDocument();
    });

    fireEvent.click(bellButton);
    expect(await screen.findByText("Live")).toBeInTheDocument();
    expect(screen.getAllByText("New quote request from Rohan").length).toBeGreaterThanOrEqual(2);
  });
});
