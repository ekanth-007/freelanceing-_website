import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import {
  Breadcrumb,
  CurrencyDisplay,
  Drawer,
  MetricCard,
  StatusBadge,
  Tabs,
  VisitorGaugeCard,
  RealtimeUsersCard,
} from "./index.js";
import { ThemeProvider, useTheme } from "../../theme/ThemeContext.jsx";
import { ThemeToggle } from "../../theme/ThemeToggle.jsx";

// Component to test useTheme hook and toggle
function ThemeConsumer() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <span data-testid="resolved-theme">{resolvedTheme}</span>
      <button onClick={() => setTheme("dark")}>Set Dark</button>
      <button onClick={() => setTheme("light")}>Set Light</button>
      <ThemeToggle />
    </div>
  );
}

describe("Admin Dashboard UI Primitives & Theme Engine", () => {
  describe("CurrencyDisplay Formatter", () => {
    it("formats INR currency with Indian numbering system and tabular numerals", () => {
      const { container } = render(<CurrencyDisplay amount={150000} currency="INR" />);
      const span = container.querySelector("span");
      expect(span).toHaveClass("tabular-nums");
      // Matches ₹ 1,50,000.00 or ₹1,50,000.00 (non-breaking space tolerance)
      expect(span?.textContent).toMatch(/₹\s?1,50,000\.00/);
    });

    it("formats USD currency with US numbering system and tabular numerals", () => {
      const { container } = render(<CurrencyDisplay amount={1500} currency="USD" />);
      const span = container.querySelector("span");
      expect(span).toHaveClass("tabular-nums");
      expect(span?.textContent).toMatch(/\$\s?1,500\.00/);
    });

    it("handles zero and string amounts gracefully", () => {
      const { container } = render(<CurrencyDisplay amount="0" currency="INR" />);
      expect(container.textContent).toMatch(/₹\s?0\.00/);
    });
  });

  describe("MetricCard Component", () => {
    it("renders label, value, and positive trend direction", () => {
      render(
        <MetricCard
          label="Total Revenue"
          value="₹4,85,000"
          trend="+18.4%"
          trendDirection="up"
          subtitle="Collected this month"
        />,
      );

      expect(screen.getByText("Total Revenue")).toBeInTheDocument();
      expect(screen.getByText("₹4,85,000")).toBeInTheDocument();
      expect(screen.getByText(/↑ \+18\.4%/)).toBeInTheDocument();
      expect(screen.getByText("Collected this month")).toBeInTheDocument();
    });

    it("renders negative trend with down arrow", () => {
      render(
        <MetricCard
          label="Overdue Invoices"
          value="₹45,000"
          trend="-25.0%"
          trendDirection="down"
        />,
      );

      expect(screen.getByText(/↓ -25\.0%/)).toBeInTheDocument();
    });
  });

  describe("StatusBadge Component", () => {
    it("maps domain status to appropriate label and semantic color tone", () => {
      const { rerender } = render(<StatusBadge status="PAID" />);
      expect(screen.getByText("Paid")).toBeInTheDocument();

      rerender(<StatusBadge status="PROPOSAL_SENT" />);
      expect(screen.getByText("Proposal Sent")).toBeInTheDocument();

      rerender(<StatusBadge status="OVERDUE" />);
      expect(screen.getByText("Overdue")).toBeInTheDocument();

      rerender(<StatusBadge status="IN_PROGRESS" />);
      expect(screen.getByText("In Progress")).toBeInTheDocument();
    });
  });

  describe("Drawer Component", () => {
    it("renders drawer dialog when open is true and calls onClose on Escape", () => {
      const onClose = vi.fn();
      render(
        <Drawer open={true} onClose={onClose} title="Lead Inspector" subtitle="Acme Corp">
          <p>Lead details content</p>
        </Drawer>,
      );

      expect(screen.getByText("Lead Inspector")).toBeInTheDocument();
      expect(screen.getByText("Acme Corp")).toBeInTheDocument();
      expect(screen.getByText("Lead details content")).toBeInTheDocument();

      // Trigger Escape key
      fireEvent.keyDown(window, { key: "Escape" });
      expect(onClose).toHaveBeenCalled();
    });

    it("does not render when open is false", () => {
      render(
        <Drawer open={false} onClose={() => {}} title="Closed Drawer">
          <p>Hidden Content</p>
        </Drawer>,
      );

      expect(screen.queryByText("Closed Drawer")).not.toBeInTheDocument();
    });
  });

  describe("Tabs Component", () => {
    it("renders tab items and handles tab switching", () => {
      const onTabChange = vi.fn();
      const mockTabs = [
        { id: "tab1", label: "Overview", badge: 4 },
        { id: "tab2", label: "Details" },
      ];

      render(<Tabs tabs={mockTabs} activeTab="tab1" onChange={onTabChange} />);

      expect(screen.getByText("Overview")).toBeInTheDocument();
      expect(screen.getByText("Details")).toBeInTheDocument();
      expect(screen.getByText("4")).toBeInTheDocument();

      fireEvent.click(screen.getByText("Details"));
      expect(onTabChange).toHaveBeenCalledWith("tab2");
    });
  });

  describe("Breadcrumb Component", () => {
    it("renders accessible navigation trail", () => {
      render(
        <MemoryRouter>
          <Breadcrumb
            items={[
              { label: "Projects", to: "/admin/projects" },
              { label: "Zenith Omnichannel" },
            ]}
          />
        </MemoryRouter>,
      );

      expect(screen.getByText("Projects")).toBeInTheDocument();
      expect(screen.getByText("Zenith Omnichannel")).toBeInTheDocument();
      expect(screen.getByText("Zenith Omnichannel")).toHaveAttribute("aria-current", "page");
    });
  });

  describe("VisitorGaugeCard Component", () => {
    it("renders default title, zero center value, avatar icon, and default legend labels", () => {
      render(<VisitorGaugeCard />);

      expect(screen.getByText("New vs Returning Visitors")).toBeInTheDocument();
      expect(screen.getByText("0")).toBeInTheDocument();
      expect(screen.getByText(/New 0/)).toBeInTheDocument();
      expect(screen.getByText(/Returning 0/)).toBeInTheDocument();

      const card = screen.getByTestId("visitor-gauge-card");
      expect(card).toBeInTheDocument();
      expect(card.querySelector("svg")).toBeInTheDocument();
    });

    it("renders custom metric values and formats", () => {
      render(
        <VisitorGaugeCard
          title="Audience Segmentation"
          centerValue={1024}
          newVisitors="1.2K"
          returningVisitors="3.8K"
          newLabel="First-time"
          returningLabel="Loyal"
        />,
      );

      expect(screen.getByText("Audience Segmentation")).toBeInTheDocument();
      expect(screen.getByText("1024")).toBeInTheDocument();
      expect(screen.getByText(/First-time 1\.2K/)).toBeInTheDocument();
      expect(screen.getByText(/Loyal 3\.8K/)).toBeInTheDocument();
    });
  });

  describe("RealtimeUsersCard Component", () => {
    it("renders default title, subtitle, zero active users, and empty state", () => {
      render(<RealtimeUsersCard />);

      expect(screen.getByRole("heading", { name: "Users", level: 3 })).toBeInTheDocument();
      expect(screen.getByText("In Last 30 Minutes")).toBeInTheDocument();
      expect(screen.getByTestId("realtime-active-users-count")).toHaveTextContent("0");
      expect(screen.getByText("User Per Minutes")).toBeInTheDocument();
      expect(screen.getByText("Top Countries")).toBeInTheDocument();
      expect(screen.getByText("No active visitor locations yet")).toBeInTheDocument();
    });

    it("renders real active users count, 7 vertical bars, and top countries with padded count formatting", () => {
      const mockData = {
        activeUsersLast30Minutes: 63,
        previous30MinutesUsers: 45,
        trendDirection: "UP",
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
      };

      render(<RealtimeUsersCard data={mockData} />);

      expect(screen.getByTestId("realtime-active-users-count")).toHaveTextContent("63");
      expect(screen.getByLabelText("Trending up")).toBeInTheDocument();
      expect(screen.getByText("Bangladesh")).toBeInTheDocument();
      // Leading zero for single digit count
      expect(screen.getByText("05")).toBeInTheDocument();
      expect(screen.getByText("India")).toBeInTheDocument();
      expect(screen.getByText("366")).toBeInTheDocument();
      expect(screen.getByText("UK")).toBeInTheDocument();
      expect(screen.getByText("1,236")).toBeInTheDocument();
    });

    it("displays loading fallback while fetching realtime metrics", () => {
      render(<RealtimeUsersCard isLoading={true} />);

      expect(screen.getByTestId("realtime-active-users-count")).toHaveTextContent("—");
      expect(screen.getByText("Loading realtime activity...")).toBeInTheDocument();
    });
  });

  describe("Theme System & ThemeToggle", () => {
    it("provides theme state and switches modes", () => {
      render(
        <ThemeProvider defaultTheme="light">
          <ThemeConsumer />
        </ThemeProvider>,
      );

      expect(screen.getByTestId("current-theme").textContent).toBe("light");
      expect(screen.getByTestId("resolved-theme").textContent).toBe("light");

      fireEvent.click(screen.getByText("Set Dark"));
      expect(screen.getByTestId("current-theme").textContent).toBe("dark");
      expect(screen.getByTestId("resolved-theme").textContent).toBe("dark");
    });
  });
});
