import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import AdminHomePage from "./AdminHomePage.jsx";
import { apiClient } from "../lib/api.js";

vi.mock("../lib/api.js", () => ({
  apiClient: {
    get: vi.fn(),
  },
  apiErrorMessage: vi.fn((err, fallback) => fallback || "An error occurred"),
}));

describe("AdminHomePage Refresh Functionality", () => {
  let queryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });

    apiClient.get.mockImplementation((path) => {
      if (path.includes("/admin/media")) {
        return Promise.resolve({ data: { data: { totalElements: 12 } } });
      }
      if (path.includes("/admin/audit")) {
        return Promise.resolve({ data: { data: { totalElements: 34, content: [] } } });
      }
      if (path.includes("/admin/services")) {
        return Promise.resolve({ data: { data: [{ id: "1", published: true }] } });
      }
      if (path.includes("/admin/technologies")) {
        return Promise.resolve({ data: { data: [{ id: "1", active: true }] } });
      }
      if (path.includes("/admin/pricing")) {
        return Promise.resolve({ data: { data: [{ id: "1", active: true }] } });
      }
      if (path.includes("/admin/testimonials")) {
        return Promise.resolve({ data: { data: [{ id: "1", published: true }] } });
      }
      if (path.includes("/admin/content/faqs")) {
        return Promise.resolve({ data: { data: [{ id: "1", published: true }] } });
      }
      if (path.includes("/admin/content/work-process")) {
        return Promise.resolve({ data: { data: [{ id: "1", published: true }] } });
      }
      if (path.includes("/admin/portfolio")) {
        return Promise.resolve({ data: { data: [{ id: "1", published: true }] } });
      }
      if (path.includes("/admin/blog")) {
        return Promise.resolve({ data: { data: [{ id: "1", published: true }] } });
      }
      if (path.includes("/admin/profile")) {
        return Promise.resolve({ data: { data: { skills: ["React", "Java"] } } });
      }
      if (path.includes("/admin/crm")) {
        return Promise.resolve({
          data: {
            data: {
              totalInquiries: 8,
              newInquiries: 3,
              newLeads: 4,
              activeClients: 5,
              conversionTrend: [],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: null } });
    });
  });

  it("renders workspace overview and enables the refresh button", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <AdminHomePage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(screen.getByText("Workspace overview")).toBeInTheDocument();

    await waitFor(() => {
      const refreshBtn = screen.getByRole("button", { name: /Refresh workspace overview data/i });
      expect(refreshBtn).toBeInTheDocument();
      expect(refreshBtn).toBeEnabled();
      expect(refreshBtn).toHaveTextContent("Refresh");
    });
  });

  it("clicking refresh button triggers refetch for all queries", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <AdminHomePage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Workspace overview")).toBeInTheDocument();
    });

    const refreshBtn = screen.getByRole("button", { name: /Refresh workspace overview data/i });
    expect(refreshBtn).toBeEnabled();

    const initialCallCount = apiClient.get.mock.calls.length;
    expect(initialCallCount).toBeGreaterThan(0);

    fireEvent.click(refreshBtn);

    await waitFor(() => {
      expect(apiClient.get.mock.calls.length).toBeGreaterThan(initialCallCount);
      expect(refreshBtn).toBeEnabled();
      expect(refreshBtn).toHaveTextContent("Refresh");
    });
  });

  it("renders retry banner when an error occurs and clicking retry refetches", async () => {
    apiClient.get.mockRejectedValueOnce(new Error("Network failure"));

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <AdminHomePage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Some metrics could not be loaded from the server/i)).toBeInTheDocument();
    });

    const retryBtn = screen.getByRole("button", { name: /Retry all/i });
    expect(retryBtn).toBeInTheDocument();

    const callCountBeforeRetry = apiClient.get.mock.calls.length;
    fireEvent.click(retryBtn);

    await waitFor(() => {
      expect(apiClient.get.mock.calls.length).toBeGreaterThan(callCountBeforeRetry);
    });
  });
});
