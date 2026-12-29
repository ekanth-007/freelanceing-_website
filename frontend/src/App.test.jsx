import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";
import { apiClient } from "./lib/api.js";
import { resolveMockPublicData } from "./mock_data/index.js";

vi.mock("./lib/api.js", () => ({
  apiClient: {
    get: vi.fn((path) => {
      if (path === "/public/pricing/packages") {
        return Promise.resolve({
          data: {
            data: [
              ...resolveMockPublicData(path),
              {
                id: "pkg-api-test",
                name: "REST API Package",
                slug: "rest-api-package",
                summary: "Backend APIs built with Spring Boot and MySQL.",
                featured: false,
                active: true,
                customQuote: false,
                prices: [],
                features: [
                  { id: "af-1", featureText: "Spring Boot REST APIs", included: true },
                  { id: "af-2", featureText: "React portal for management", included: true },
                ],
              },
            ],
          },
        });
      }
      const data = resolveMockPublicData(path);
      return Promise.resolve({ data: { data: data === undefined ? null : data } });
    }),
    post: vi.fn(() => Promise.resolve({ data: { data: {} } })),
  },
  apiErrorMessage: (error, fallback) => error?.response?.data?.message ?? fallback,
  publicMediaUrl: (id) => (id?.startsWith("/") ? id : `/api/v1/public/media/${id}`),
  refreshAccessToken: vi.fn().mockRejectedValue(new Error("No test session")),
  setAccessToken: vi.fn(),
  getAccessToken: vi.fn(() => null),
}));

describe("freelance platform public site", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.pushState({}, "", "/");
  });

  it("renders freelance-first home hero, CTAs, floating WhatsApp button, and no job-seeking text or resume link", async () => {
    render(<App />);

    expect(
      await screen.findByRole(
        "heading",
        { name: /websites and web apps that make your business easier to run\./i },
        { timeout: 15000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /I'm Eknath, a freelance Java & React developer in Pune\. I build business websites, admin panels and booking systems, with clear scope and pricing agreed upfront\./i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/what i build with/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Eknath Changade on LinkedIn" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Eknath Changade on GitHub" })).not.toBeInTheDocument();
    expect(screen.queryByText("Java, Spring Boot, MySQL, React")).not.toBeInTheDocument();
    expect(screen.queryByText(/screenshot coming soon/i)).not.toBeInTheDocument();

    const quoteLinks = screen.getAllByRole("link", { name: /start a project/i });
    expect(quoteLinks.length).toBeGreaterThanOrEqual(2);
    expect(quoteLinks.every((link) => link.getAttribute("href") === "/quote")).toBe(true);

    const whatsappLinks = screen.getAllByRole("link", { name: /whatsapp me/i });
    expect(whatsappLinks.length).toBeGreaterThanOrEqual(1);
    expect(
      whatsappLinks.every((link) => link.getAttribute("href") === "https://wa.me/918329274587"),
    ).toBe(true);

    expect(screen.queryByText(/also open to full-time roles/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/join within 15 days/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/engineering roles/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /java role/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /download resume/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Writing" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /words from collaborators/i })).not.toBeInTheDocument();

    // View All Skills expands beyond 10 unique verified skills
    const viewAllSkillsBtn = await screen.findByRole("button", { name: /view all skills/i });
    expect(viewAllSkillsBtn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(viewAllSkillsBtn);
    expect(viewAllSkillsBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Spring Security")).toBeInTheDocument();
    expect(screen.getByText("Redux")).toBeInTheDocument();
    // MySQL appears only once as a skill label inside the My Skills card (ignoring aria-hidden SVG <text>)
    const skillsCard = screen.getByRole("heading", { name: "My Skills" }).closest("div.rounded-2xl");
    expect(
      Array.from(skillsCard.querySelectorAll("span")).filter((el) => el.textContent?.trim() === "MySQL"),
    ).toHaveLength(1);

    // Floating WhatsApp button present and unified navbar links
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(nav.textContent).toContain("Home");
    expect(nav.textContent).toContain("About");
    expect(nav.textContent).toContain("Services");
    expect(nav.textContent).toContain("Work");
    expect(nav.textContent).toContain("Pricing");
    expect(nav.textContent).toContain("Contact");
    expect(nav.textContent).not.toContain("Resume");
    expect(screen.getByRole("link", { name: "Resume" })).toHaveAttribute("href", "/resume");
    const hireMeLinks = screen.getAllByRole("link", { name: "Hire Me" });
    expect(hireMeLinks.length).toBeGreaterThanOrEqual(2);
    expect(hireMeLinks.every((link) => link.getAttribute("href") === "/quote")).toBe(true);

    const floatingWhatsapp = screen.getByRole("link", { name: "Chat on WhatsApp" });
    expect(floatingWhatsapp).toHaveAttribute("href", "https://wa.me/918329274587");

    const footerNote = screen.getByText(/freelance web development · pune, maharashtra, india/i);
    expect(footerNote.parentElement?.className).toContain("pb-24");

    // Client-first section order: My Services appears before My Skills
    const servicesHeading = screen.getByRole("heading", { name: "My Services" });
    const skillsHeading = screen.getByRole("heading", { name: "My Skills" });
    expect(
      servicesHeading.compareDocumentPosition(skillsHeading) &
        window.Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    // Phase 02 required sections present
    expect(screen.getByRole("heading", { name: "Why Work With Me" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "My Development Process" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Project Highlights" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Common Questions" })).toBeInTheDocument();
    expect(screen.getByText("Who is Eknath Changade?")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open navigation menu" }));
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.queryByRole("link", { name: "Chat on WhatsApp" })).not.toBeInTheDocument();
  }, 15000);

  it("renders the redesigned About page with hero, 3 problem cards, 4 reasons, short story, 3 projects, closing CTA, resume link, and LinkedIn URL", async () => {
    window.history.pushState({}, "", "/about");
    render(<App />);

    expect(
      await screen.findByRole("heading", {
        name: /you have a business to run\. i'll build the software behind it\./i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Hi, I'm Eknath, a freelance Java and React developer in Pune."),
    ).toBeInTheDocument();

    // No bracketed layout labels should ever appear
    expect(screen.queryByText(/\[Hero:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\[3 cards:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\[4 points:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\[Short story\]/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\[Project screenshots:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\[Closing banner\]/i)).not.toBeInTheDocument();

    // 3 problem cards
    expect(screen.getByRole("heading", { name: "Sound familiar?" })).toBeInTheDocument();
    expect(screen.getByText(/Customers can't find me online\./)).toBeInTheDocument();
    expect(screen.getByText("A clean business website")).toBeInTheDocument();
    expect(screen.getByText(/I manage everything in Excel and WhatsApp\./)).toBeInTheDocument();
    expect(screen.getByText("A simple admin panel")).toBeInTheDocument();
    expect(screen.getByText(/I need bookings or orders online\./)).toBeInTheDocument();
    expect(screen.getByText("A booking or ordering system")).toBeInTheDocument();

    // 4-item / business client benefits + client project benefits
    expect(screen.getByRole("heading", { name: "Why work with me" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Direct contact" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Clear scope" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Visible progress" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Proper handover" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "What Every Project Gets" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "My Journey" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "My Development Philosophy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "My Working Process" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Quick Facts" })).toBeInTheDocument();

    // Short story & resume download link (no CGPA exposed on client-facing About page)
    expect(
      screen.getByText(/I studied Information Technology and trained in Full Stack Java\./),
    ).toBeInTheDocument();
    expect(screen.queryByText(/6\.58/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /download resume/i })).toBeInTheDocument();

    // 3 project screenshots section (hides image area when no screenshot exists)
    expect(screen.getByRole("heading", { name: "See what I've built" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View my work" })).toHaveAttribute("href", "/portfolio");
    expect(screen.queryByText(/screenshot coming soon/i)).not.toBeInTheDocument();
    expect(screen.getByRole("main").className).toContain("max-w-7xl");

    // Closing banner
    expect(
      screen.getByRole("heading", {
        name: /have an idea\? tell me about it\. the first conversation is free\./i,
      }),
    ).toBeInTheDocument();

    // WhatsApp + consistent LinkedIn URL
    expect(screen.getByRole("link", { name: "LinkedIn profile" })).toHaveAttribute(
      "href",
      "https://linkedin.com/in/eknath-changade-full-stack-java-developer",
    );
    expect(screen.getAllByRole("link", { name: /whatsapp me/i }).every(
      (link) => link.getAttribute("href") === "https://wa.me/918329274587",
    )).toBe(true);
  });

  it("shows 3 featured projects on Home and all projects on Work with accurate status badges and filters", async () => {
    const mockProjects = resolveMockPublicData("/public/portfolio");
    const { unmount } = render(<App />);

    for (const project of mockProjects.slice(0, 3)) {
      expect(await screen.findByRole("heading", { name: project.title })).toBeInTheDocument();
    }
    // Career Connect (Demo Project), Hospital & PDF-to-Word (Personal Project)
    expect(screen.getAllByText("Demo Project").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Personal Project").length).toBeGreaterThanOrEqual(2);
    unmount();

    window.history.pushState({}, "", "/portfolio");
    render(<App />);
    for (const project of mockProjects) {
      expect((await screen.findAllByRole("heading", { name: project.title })).length).toBeGreaterThanOrEqual(1);
    }
    expect(screen.getAllByText("Concept Project").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("button", { name: "Concept Project" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Filter projects by status" })).toBeInTheDocument();
    await waitFor(() => {
      const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
      expect(desc).toMatch(/Career Connect Portal/);
      expect(desc).not.toMatch(/enterprise platforms/i);
    });
  });

  it("loads case study and service detail pages directly with structured sections and handles missing slugs", async () => {
    window.history.pushState({}, "", "/portfolio/career-connect-portal");
    const { unmount } = render(<App />);

    expect(await screen.findByRole("heading", { name: "Career Connect Portal" })).toBeInTheDocument();
    expect(screen.getAllByText("Demo Project").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("heading", { name: "Project objective" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Problem" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Solution" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Features" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Architecture" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Screenshots" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Challenges" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Implementation details" })).toBeInTheDocument();
    const liveDemoLinks = screen.getAllByRole("link", { name: /live demo/i });
    expect(liveDemoLinks.length).toBeGreaterThanOrEqual(1);
    expect(
      liveDemoLinks.every((link) => link.getAttribute("href") === "https://mini-project-green-seven.vercel.app/"),
    ).toBe(true);
    unmount();

    window.history.pushState({}, "", "/services/backend-api-and-existing-project-help");
    const serviceView = render(<App />);
    expect(await screen.findByRole("heading", { name: "Backend API & Existing Project Help" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Who it is for" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "What is included" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Business problem" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Proposed solution" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Relevant project examples" })).toBeInTheDocument();
    serviceView.unmount();

    // Old URL redirects to new matching detail page
    window.history.pushState({}, "", "/services/backend-and-apis");
    const redirectView = render(<App />);
    expect(await screen.findByRole("heading", { name: "Backend API & Existing Project Help" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/services/backend-api-and-existing-project-help");
    redirectView.unmount();

    // Unknown slug still renders not-found
    window.history.pushState({}, "", "/services/does-not-exist");
    const missingServiceView = render(<App />);
    expect(await screen.findByText("Service not found")).toBeInTheDocument();
    missingServiceView.unmount();

    window.history.pushState({}, "", "/blog/missing-article");
    render(<App />);
    expect(await screen.findByText("Article not found")).toBeInTheDocument();
  });

  it("renders redesigned Pricing page with short titles, no duplicates, no Default INR, Recommended badge, Starting at prices, and working INR/USD switch", async () => {
    window.history.pushState({}, "", "/pricing");
    render(<App />);

    // 3 priced packages with short titles
    expect(await screen.findByRole("heading", { name: "Business Website" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Web Application" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Custom Development" })).toBeInTheDocument();

    // Renamed badge & removed default currency label
    expect(screen.getByText("Recommended")).toBeInTheDocument();
    expect(screen.queryByText("Popular")).not.toBeInTheDocument();
    expect(screen.queryByText(/default:\s*inr/i)).not.toBeInTheDocument();

    // Prices formatted as "Starting at ₹..." with no ".00"
    expect(screen.getByText("Starting at ₹8,000")).toBeInTheDocument();
    expect(screen.getByText("Starting at ₹25,000")).toBeInTheDocument();
    expect(screen.getByText("Starting at ₹50,000")).toBeInTheDocument();
    expect(screen.queryByText(/\.00/)).not.toBeInTheDocument();

    // No invented fixed delivery times or payment terms under wrong labels
    expect(screen.queryByText("Payment terms")).not.toBeInTheDocument();
    expect(screen.getByText("Advanced API development")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Revision policy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /support & handover policy/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pricing FAQ" })).toBeInTheDocument();
    expect(screen.getAllByText("Based on scope").length).toBeGreaterThanOrEqual(3);

    // Confirmed fields not repeated as "Confirmed with quote"; single line below cards
    expect(screen.queryByText("Confirmed with quote")).not.toBeInTheDocument();
    expect(
      screen.getByText("Timeline and payment terms are confirmed in your quote."),
    ).toBeInTheDocument();

    // No duplicate revision or deployment support lines inside the same card (excluding comparison table)
    expect(screen.getAllByText("1 revision round").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("2 revision rounds").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("3 revision rounds").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Deployment support")).toHaveLength(3);
    expect(screen.getByRole("heading", { name: "Compare packages" })).toBeInTheDocument();

    // API package "React portal" line stripped
    expect(screen.getByText("Spring Boot REST APIs")).toBeInTheDocument();
    expect(screen.queryByText(/react portal/i)).not.toBeInTheDocument();

    // INR / USD switch works
    const usdButton = screen.getByRole("button", { name: "USD" });
    fireEvent.click(usdButton);
    expect(usdButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByText(/USD pricing is not listed/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("link", { name: /request usd quote/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("heading", { name: /maintenance & technical support/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "INR" }));
    expect(screen.getByText("Starting at ₹8,000")).toBeInTheDocument();
  });

  it("publishes accurate privacy disclosures and terms & conditions page", async () => {
    window.history.pushState({}, "", "/privacy");
    const { unmount } = render(<App />);

    expect(await screen.findByRole("heading", { name: /privacy policy/i })).toBeInTheDocument();
    expect(screen.getByText(/GTM-TTWXJKXL/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /file attachments/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /google tag manager, analytics & cookies/i })).toBeInTheDocument();
    expect(screen.getByText(/Cloudflare Turnstile/)).toBeInTheDocument();
    unmount();

    window.history.pushState({}, "", "/terms");
    render(<App />);
    expect(await screen.findByRole("heading", { name: /terms & conditions/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /revisions/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /support & maintenance/i })).toBeInTheDocument();
  });

  it("validates the 5-step quote wizard and attachments before any submission", async () => {
    window.history.pushState({}, "", "/quote");
    render(<App />);

    expect(await screen.findByRole("heading", { name: /tell me about the work/i })).toBeInTheDocument();
    expect(screen.getByText(/Step 1 of 5: Client Details/i)).toBeInTheDocument();

    // Step 1 validation
    fireEvent.click(screen.getByRole("button", { name: /^next$/i }));
    expect(await screen.findByText("Enter at least 2 characters.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Eknath Changade" } });
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "ekanath@gmail.com" } });
    fireEvent.click(screen.getByRole("button", { name: /^next$/i }));

    // Step 2 validation
    expect(await screen.findByText(/Step 2 of 5: Project Details/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^next$/i }));
    expect(await screen.findByText("Choose or enter a project type.")).toBeInTheDocument();
    expect(screen.getByText("Add a little more detail (at least 20 characters).")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Project category"), { target: { value: "Web Application" } });
    fireEvent.change(screen.getByLabelText("Project details"), {
      target: { value: "Need a Spring Boot and React dashboard for managing bookings." },
    });
    fireEvent.click(screen.getByRole("button", { name: /^next$/i }));

    // Step 3 -> Step 4
    expect(await screen.findByText(/Step 3 of 5: Budget & Timeline/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^next$/i }));

    // Step 4 attachment validation
    expect(await screen.findByText(/Step 4 of 5: Attachments/i)).toBeInTheDocument();
    const attachmentInput = screen.getByLabelText("Attachments (optional)");
    const badFile = new File(["hello"], "notes.txt", { type: "text/plain" });
    fireEvent.change(attachmentInput, { target: { files: [badFile] } });
    fireEvent.click(screen.getByRole("button", { name: /^next$/i }));
    expect(
      await screen.findByText(/Use up to 5 PNG, JPEG, GIF, WebP, or PDF files/i),
    ).toBeInTheDocument();
  });

  it("renders the dedicated Resume page with education, training, and PDF download", async () => {
    window.history.pushState({}, "", "/resume");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Eknath Changade" })).toBeInTheDocument();
    expect(screen.queryByText(/Accure Softech/i)).not.toBeInTheDocument();
    expect(screen.getByText("B.E. Information Technology")).toBeInTheDocument();
    expect(screen.getByText("SEED Infotech, Pune")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /download pdf/i })).toHaveAttribute("href", "/resume.pdf");
  });

  it("filters and searches projects on the Portfolio page", async () => {
    window.history.pushState({}, "", "/portfolio");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Career Connect Portal" })).toBeInTheDocument();
    const searchInput = screen.getByPlaceholderText(/search projects or tech/i);
    fireEvent.change(searchInput, { target: { value: "Hospital" } });
    expect(screen.getByRole("heading", { name: "Hospital Management System" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Career Connect Portal" })).not.toBeInTheDocument();
  });

  it("submits a contact inquiry and shows its reference number", async () => {
    window.history.pushState({}, "", "/contact");
    apiClient.post.mockResolvedValue({
      data: { data: { inquiryNumber: "INQ-2026-0001", message: "Thank you. Your message has been received." } },
    });
    render(<App />);

    expect(
      await screen.findByText(/tell me about your business website, admin panel, or app idea/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /connect on linkedin/i })).toBeInTheDocument();
    fireEvent.change(await screen.findByLabelText("Your name"), { target: { value: "Eknath Changade" } });
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "ekanath@gmail.com" } });
    fireEvent.change(screen.getByLabelText("How can I help?"), {
      target: { value: "I would like to discuss a new business website project." },
    });
    expect(screen.getByLabelText(/project type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/budget range/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/expected timeline/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: /privacy policy/i }));
    const submit = await screen.findByRole("button", { name: /send message/i });
    await waitFor(() => expect(submit).not.toBeDisabled());
    fireEvent.click(submit);

    await waitFor(() =>
      expect(apiClient.post).toHaveBeenCalledWith("/public/inquiries/contact", expect.any(FormData)),
    );
    expect(await screen.findByText(/Reference: INQ-2026-0001/)).toBeInTheDocument();
    const contactCall = apiClient.post.mock.calls.find(([url]) => url === "/public/inquiries/contact");
    expect(contactCall[1].get("name")).toBe("Eknath Changade");
  });

  it("rejects disposable or temporary email addresses on contact form", async () => {
    window.history.pushState({}, "", "/contact");
    render(<App />);

    fireEvent.change(await screen.findByLabelText("Your name"), { target: { value: "Spam Bot" } });
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "bot@tempmail.com" } });
    fireEvent.change(screen.getByLabelText("How can I help?"), {
      target: { value: "This is a spam inquiry from a temp address." },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /privacy policy/i }));
    const submit = await screen.findByRole("button", { name: /send message/i });
    await waitFor(() => expect(submit).not.toBeDisabled());
    fireEvent.click(submit);

    expect(
      await screen.findByText(/Temporary, disposable, or fake email addresses are not accepted/),
    ).toBeInTheDocument();
    expect(apiClient.post.mock.calls.find(([url]) => url === "/public/inquiries/contact")).toBeUndefined();
  });

  it("renders redesigned Services page with 4 cards, no filter tabs, How it works, FAQ, and SEO tags", async () => {
    window.history.pushState({}, "", "/services");
    render(<App />);

    expect(
      await screen.findByRole("heading", { name: /what can i build for your business\?/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Websites and software that save you time and help customers reach you."),
    ).toBeInTheDocument();

    // Category filter tabs removed
    expect(screen.queryByRole("button", { name: "All services" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "React frontend" })).not.toBeInTheDocument();

    // 4 service cards
    expect(screen.getByRole("heading", { name: "Business Website" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Admin Panel & Management System" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Booking & Online Ordering" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Backend API & Existing Project Help" })).toBeInTheDocument();
    expect(screen.queryByText("Java, Spring Boot, MySQL, React")).not.toBeInTheDocument();

    const discussLinks = screen.getAllByRole("link", { name: /discuss your project/i });
    expect(discussLinks).toHaveLength(4);
    expect(discussLinks.every((link) => link.getAttribute("href") === "/quote")).toBe(true);

    // How it works
    expect(screen.getByRole("heading", { name: "How it works" })).toBeInTheDocument();
    expect(screen.getByText("Talk")).toBeInTheDocument();
    expect(screen.getByText("Scope & price")).toBeInTheDocument();
    expect(screen.getByText("Build in milestones")).toBeInTheDocument();
    expect(screen.getByText("Launch & handover")).toBeInTheDocument();

    // FAQ
    expect(screen.getByRole("heading", { name: "FAQ" })).toBeInTheDocument();
    expect(screen.getByText("How much will it cost?")).toBeInTheDocument();
    expect(screen.getByText("How long will it take?")).toBeInTheDocument();
    expect(screen.getByText("Do I need to know anything technical?")).toBeInTheDocument();
    expect(screen.getByText("Do you work with existing projects?")).toBeInTheDocument();

    await waitFor(() => {
      expect(document.title).toContain("Services | Eknath Changade");
      expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toMatch(
        /full stack web development, java & spring boot/i,
      );
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
        "https://freelanceing-website.vercel.app/services",
      );
      expect(document.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(
        "https://freelanceing-website.vercel.app/services",
      );
      expect(document.querySelector('meta[property="og:image"]')?.getAttribute("content")).toBe(
        "https://freelanceing-website.vercel.app/profile.jpg",
      );
      expect(document.querySelector('meta[name="twitter:image"]')?.getAttribute("content")).toBe(
        "https://freelanceing-website.vercel.app/profile.jpg",
      );
    });
  });
});
