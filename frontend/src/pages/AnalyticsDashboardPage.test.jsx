import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AnalyticsDashboardPage from "./AnalyticsDashboardPage.jsx";
import { apiClient } from "../lib/api.js";

vi.mock("../lib/api.js", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("AnalyticsDashboardPage", () => {
  let queryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });

    apiClient.get.mockImplementation((path) => {
      if (path.includes("/realtime")) {
        return Promise.resolve({
          data: {
            data: {
              activeUsersLast30Minutes: 63,
              previous30MinutesUsers: 50,
              trendDirection: "UP",
              changePercentage: 26.0,
              userPerMinutes: [
                { timeLabel: "28m", users: 10 },
                { timeLabel: "24m", users: 45 },
                { timeLabel: "20m", users: 8 },
                { timeLabel: "16m", users: 60 },
                { timeLabel: "12m", users: 55 },
                { timeLabel: "8m", users: 12 },
                { timeLabel: "4m", users: 9 },
              ],
              topCountries: [
                { country: "Bangladesh", users: 5 },
                { country: "India", users: 366 },
                { country: "Brazil", users: 223 },
                { country: "UK", users: 1236 },
                { country: "USA", users: 56 },
              ],
            },
          },
        });
      }
      if (path.includes("/services")) {
        return Promise.resolve({
          data: {
            data: [
              { id: "1", title: "Full-Stack Web App", slug: "web-app", startingPrice: 50000 },
              { id: "2", title: "Cloud Architecture", slug: "cloud-arch", startingPrice: 80000 },
            ],
          },
        });
      }
      if (path.includes("/overview")) {
        return Promise.resolve({
          data: {
            data: {
              totalVisitors: { currentValue: 1200, previousValue: 1000, changePercentage: 20.0, direction: "UP" },
              uniqueVisitors: { currentValue: 800, previousValue: 700, changePercentage: 14.3, direction: "UP" },
              totalRevenue: { currentValue: 350000, previousValue: 300000, changePercentage: 16.7, direction: "UP" },
              totalExpenses: { currentValue: 80000, previousValue: 70000, changePercentage: 14.3, direction: "UP" },
              netProfit: { currentValue: 270000, previousValue: 230000, changePercentage: 17.4, direction: "UP" },
              totalInquiries: { currentValue: 25, previousValue: 20, changePercentage: 25.0, direction: "UP" },
              totalLeads: { currentValue: 18, previousValue: 15, changePercentage: 20.0, direction: "UP" },
              activeProjects: { currentValue: 5, previousValue: 4, changePercentage: 25.0, direction: "UP" },
              paidInvoices: { currentValue: 8, previousValue: 6, changePercentage: 33.3, direction: "UP" },
              blogViews: { currentValue: 450, previousValue: 300, changePercentage: 50.0, direction: "UP" },
            },
          },
        });
      }
      if (path.includes("/website")) {
        return Promise.resolve({
          data: {
            data: {
              totalVisitors: 1200,
              uniqueVisitors: 800,
              trafficTrend: [
                { date: "2026-11-01", totalViews: 40, uniqueVisitors: 25 },
                { date: "2026-11-02", totalViews: 50, uniqueVisitors: 30 },
              ],
              trafficSources: [
                { source: "DIRECT", count: 600, percentage: 50.0 },
                { source: "GOOGLE", count: 400, percentage: 33.3 },
              ],
              mostVisitedPages: [
                { path: "/", pageTitle: "Home", views: 500, uniqueVisitors: 350 },
                { path: "/blog/react-guide", pageTitle: "React Guide", views: 200, uniqueVisitors: 150 },
              ],
              deviceBreakdown: [
                { deviceType: "DESKTOP", count: 900, percentage: 75.0 },
                { deviceType: "MOBILE", count: 300, percentage: 25.0 },
              ],
            },
          },
        });
      }
      if (path.includes("/leads")) {
        return Promise.resolve({
          data: {
            data: {
              totalInquiries: 25,
              totalLeads: 18,
              newLeads: 5,
              pendingLeads: 8,
              convertedLeads: 4,
              rejectedLeads: 1,
              conversionRate: 22.2,
              inquirySources: [
                { source: "CONTACT", count: 15, percentage: 60.0 },
                { source: "QUOTE", count: 10, percentage: 40.0 },
              ],
              leadTrend: [{ month: "2026-10", newLeads: 10, conversions: 2 }],
            },
          },
        });
      }
      if (path.includes("/revenue")) {
        return Promise.resolve({
          data: {
            data: {
              totalRevenue: 350000,
              paidAmount: 350000,
              pendingAmount: 50000,
              revenueTrend: [{ period: "2026-10", amount: 150000 }],
              yearlyRevenue: [{ year: 2026, amount: 350000 }],
            },
          },
        });
      }
      if (path.includes("/finance")) {
        return Promise.resolve({
          data: {
            data: {
              totalRevenue: 350000,
              totalExpenses: 80000,
              netProfit: 270000,
              profitMargin: 77.1,
              categoryBreakdown: [{ categoryName: "Software", amount: 50000, percentage: 62.5 }],
              financialTrend: [{ month: "2026-10", revenue: 150000, expenses: 40000, netProfit: 110000 }],
            },
          },
        });
      }
      if (path.includes("/projects")) {
        return Promise.resolve({
          data: {
            data: {
              totalProjects: 10,
              activeProjects: 5,
              completedProjects: 4,
              onHoldProjects: 1,
              cancelledProjects: 0,
              completionTrend: [{ month: "2026-10", completedCount: 2 }],
              taskBreakdown: { todo: 5, inProgress: 8, blocked: 2, done: 20, total: 35 },
            },
          },
        });
      }
      if (path.includes("/invoices")) {
        return Promise.resolve({
          data: {
            data: {
              totalInvoices: 12,
              paidInvoices: 8,
              unpaidInvoices: 3,
              overdueInvoices: 1,
              invoicedAmount: 400000,
              paidAmount: 350000,
              outstandingAmount: 50000,
              collectionRate: 87.5,
              statusBreakdown: [{ status: "PAID", count: 8, percentage: 66.7 }],
            },
          },
        });
      }
      if (path.includes("/blog")) {
        return Promise.resolve({
          data: {
            data: {
              totalViews: 450,
              mostPopularPosts: [
                { id: "1", title: "Clean Code", slug: "clean-code", views: 250, uniqueVisitors: 180, categories: ["Design"] },
              ],
              viewsByCategory: [{ categoryName: "Design", views: 250, percentage: 55.6 }],
              recentPerformance: [],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: {} } });
    });
  });

  it("renders dashboard header and executive KPI strip", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <AnalyticsDashboardPage />
      </QueryClientProvider>
    );

    expect(screen.getByText("Enterprise Analytics Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Collected Revenue")).toBeInTheDocument();
    expect(screen.getByText("Net Profit")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("1200")).toBeInTheDocument();
      expect(screen.getByText(/3,50,000/)).toBeInTheDocument();
      expect(screen.getByText(/2,70,000/)).toBeInTheDocument();
    });
  });

  it("switches to Website tab and displays top visited pages", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <AnalyticsDashboardPage />
      </QueryClientProvider>
    );

    const websiteTab = screen.getByRole("button", { name: /Website Traffic/i });
    fireEvent.click(websiteTab);

    await waitFor(() => {
      expect(screen.getByText("Most Visited Pages")).toBeInTheDocument();
      expect(screen.getByText("/blog/react-guide")).toBeInTheDocument();
      expect(screen.getByText("React Guide")).toBeInTheDocument();
      expect(screen.getByText("New vs Returning Visitors")).toBeInTheDocument();
      expect(screen.getByText("User Per Minutes")).toBeInTheDocument();
      expect(screen.getByText("Top Countries")).toBeInTheDocument();
      expect(screen.getByText("Bangladesh")).toBeInTheDocument();
      expect(screen.getByText("05")).toBeInTheDocument();
      expect(screen.getByText("366")).toBeInTheDocument();
    });
  });

  it("switches to Leads & CRM tab and displays conversion rate", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <AnalyticsDashboardPage />
      </QueryClientProvider>
    );

    const leadsTab = screen.getByRole("button", { name: /Leads & CRM/i });
    fireEvent.click(leadsTab);

    await waitFor(() => {
      expect(screen.getByText("22.2%")).toBeInTheDocument();
      expect(screen.getByText("Lead-to-client win percentage")).toBeInTheDocument();
      expect(screen.getByText("Leads by Stage")).toBeInTheDocument();
    });
  });

  it("switches to Finance tab and displays net profit calculation", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <AnalyticsDashboardPage />
      </QueryClientProvider>
    );

    const financeTab = screen.getByRole("button", { name: /Expenses & Profit/i });
    fireEvent.click(financeTab);

    await waitFor(() => {
      expect(screen.getByText(/Profit Formula: Received Revenue − Expenses/i)).toBeInTheDocument();
      expect(screen.getByText("77.1%")).toBeInTheDocument();
      expect(screen.getByText("Expense Category Breakdown")).toBeInTheDocument();
    });
  });

  it("switches to Blog tab and displays popular articles", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <AnalyticsDashboardPage />
      </QueryClientProvider>
    );

    const blogTab = screen.getByRole("button", { name: /Blog Performance/i });
    fireEvent.click(blogTab);

    await waitFor(() => {
      expect(screen.getByText("Total Blog Article Reads")).toBeInTheDocument();
      expect(screen.getByText("Clean Code")).toBeInTheDocument();
      expect(screen.getByText("/blog/clean-code")).toBeInTheDocument();
    });
  });

  it("handles refresh button click and refetches dashboard data", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <AnalyticsDashboardPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Enterprise Analytics Dashboard")).toBeInTheDocument();
    });

    const refreshButton = screen.getByRole("button", { name: /Refresh analytics data/i });
    expect(refreshButton).toBeInTheDocument();
    expect(refreshButton).toBeEnabled();

    const initialCalls = apiClient.get.mock.calls.length;
    fireEvent.click(refreshButton);

    await waitFor(() => {
      expect(apiClient.get.mock.calls.length).toBeGreaterThan(initialCalls);
      expect(refreshButton).toBeEnabled();
    });
  });

  it("toggles live refresh state between active and paused", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <AnalyticsDashboardPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Live: 63 active/i })).toBeInTheDocument();
    });

    const liveToggle = screen.getByRole("button", { name: /Live: 63 active/i });
    fireEvent.click(liveToggle);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Live Paused/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Live Paused/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Live: 63 active/i })).toBeInTheDocument();
    });
  });

  it("toggles comparison with previous period", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <AnalyticsDashboardPage />
      </QueryClientProvider>
    );

    // Initial state is comparing prior enabled
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Comparing Prior/i })).toBeInTheDocument();
      expect(screen.getByText(/vs 1000 prior/i)).toBeInTheDocument();
    });

    const compareToggle = screen.getByRole("button", { name: /Comparing Prior/i });
    fireEvent.click(compareToggle);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Compare Prior/i })).toBeInTheDocument();
      expect(screen.queryByText(/vs 1000 prior/i)).not.toBeInTheDocument();
      expect(screen.getByText(/800 unique visitors/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Compare Prior/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Comparing Prior/i })).toBeInTheDocument();
      expect(screen.getByText(/vs 1000 prior/i)).toBeInTheDocument();
    });
  });

  it("displays service performance card and date range presets", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <AnalyticsDashboardPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Service Performance & Client Demand")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /7 Days/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /30 Days/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Export CSV/i })).toBeInTheDocument();
    });
  });
});
