export const SITE_NAME = "Eknath Changade";
export const SITE_TAGLINE = "Freelance Java & React Developer · Pune";
export const SITE_DESCRIPTION =
  "Freelance Java & React Developer in Pune offering website development services, admin panel development, booking systems, e-commerce, and Spring Boot REST APIs.";
export const DEFAULT_SEO_TITLE =
  "Eknath Changade — Freelance Java & React Developer Pune | Websites & Web Apps";
export const DEFAULT_SITE_URL = "https://freelanceing-website.vercel.app";

export function resolveCanonicalSiteUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return DEFAULT_SITE_URL;
  const trimmed = rawUrl.trim().replace(/\/$/, "");
  if (!trimmed) return DEFAULT_SITE_URL;
  try {
    new URL(trimmed);
    return trimmed;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const DEFAULT_CONTACT_EMAIL = "freelacingeknath2000@gmail.com";
const REMOVED_CONTACT_EMAILS = new Set(["ekanathchangade@gmail.com"]);

export function resolveContactEmail(settings, profile) {
  const candidates = [settings?.contactEmail, profile?.email, DEFAULT_CONTACT_EMAIL];
  for (const raw of candidates) {
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (trimmed && !REMOVED_CONTACT_EMAILS.has(trimmed.toLowerCase())) {
      return trimmed;
    }
  }
  return DEFAULT_CONTACT_EMAIL;
}
export const DEFAULT_WHATSAPP_URL = "https://wa.me/918329274587";
export const DEFAULT_LINKEDIN_URL =
  "https://linkedin.com/in/eknath-changade-full-stack-java-developer";
export const GTM_CONTAINER_ID = "GTM-TTWXJKXL";

export const BASE_NAV_ITEMS = [
  ["Home", "/"],
  ["About", "/about"],
  ["Services", "/services"],
  ["Work", "/portfolio"],
  ["Pricing", "/pricing"],
  ["Contact", "/contact"],
];

export const FOOTER_BOTTOM_NOTE =
  "Freelance Web Development · Pune, Maharashtra, India";

// Verified profile data (keep experience empty until confirmed).
export const VERIFIED_EXPERIENCE = [];

export const VERIFIED_EDUCATION = [
  {
    id: "edu-anuradha",
    institution: "Anuradha Engineering College, Chikhli",
    degree: "B.E. Information Technology",
    period: "Graduated May 2023",
    description: "Bachelor of Engineering in Information Technology.",
    resumeDescription: "Bachelor of Engineering in Information Technology (CGPA: 6.58 / 10).",
  },
];

export const VERIFIED_TRAINING = [
  {
    id: "trn-seed",
    institution: "SEED Infotech, Pune",
    program: "Full Stack Java Developer",
    description:
      "Structured full-stack Java training covering Core Java, Advanced Java, Spring Boot, Hibernate, SQL, and React.js.",
  },
];

export const VERIFIED_SKILL_GROUPS = [
  {
    category: "Backend",
    items: [
      "Java",
      "Core Java",
      "Advanced Java",
      "Spring Boot",
      "Spring Security",
      "Spring Data JPA",
      "Hibernate",
      "REST APIs",
    ],
  },
  {
    category: "Frontend",
    items: ["React.js", "JavaScript (ES6+)", "HTML5", "CSS3", "Redux"],
  },
  {
    category: "Database",
    items: ["MySQL", "MongoDB", "SQL"],
  },
  {
    category: "Tools",
    items: ["Git", "GitHub", "Maven", "Postman"],
  },
];

export const SERVICE_SLUG_REDIRECTS = {
  "website-design-with-react": "business-website",
  "business-websites-and-web-apps": "admin-panel-and-management-system",
  "backend-and-apis": "backend-api-and-existing-project-help",
};

export const SERVICE_CATALOG = [
  {
    id: "srv-business-website",
    slug: "business-website",
    title: "Business Website",
    shortDescription:
      "For shops, clinics and service providers who need to be found online.",
    includesText: "mobile-friendly pages, contact form, WhatsApp button, basic SEO.",
    includes: [
      "Mobile-friendly pages",
      "Contact form",
      "WhatsApp button",
      "Basic SEO",
    ],
    benefits: [
      "Clear online presence that builds trust with first-time visitors",
      "Easy mobile navigation so customers can call, email, or WhatsApp in one tap",
      "Search-engine friendly structure for local and organic discovery",
    ],
    technologies: ["React.js", "HTML5", "CSS3", "JavaScript (ES6+)"],
    deliverables: [
      "Responsive multi-page website",
      "Validated contact form",
      "WhatsApp click-to-chat integration",
      "Basic meta tags, sitemap, and deployment handover",
    ],
    timeline: "Confirmed in your written quote based on page count and content readiness.",
    requirements: [
      "Brief summary of your business and services",
      "Preferred contact details (email, phone, WhatsApp, address)",
      "Logo or photos if available",
    ],
    faqs: [
      {
        question: "Will the website work well on mobile phones?",
        answer: "Yes. Every page is designed mobile-first and tested across narrow phone, tablet, and desktop widths.",
      },
      {
        question: "Can I update details later?",
        answer: "Yes. If you need frequent edits, I can connect an admin panel or provide handover guidance.",
      },
    ],
    techNote: "React.js · HTML5 · CSS3 · Basic SEO",
    iconKey: "globe",
    descriptionHtml:
      "<p>Built for shops, clinics and service providers who need a clear, reliable presence online so customers can understand what you offer and reach you easily.</p><ul><li>Mobile-friendly pages that read cleanly on phones and computers</li><li>Contact form so inquiries reach you directly</li><li>WhatsApp button for quick customer messages</li><li>Basic SEO setup to help people find your site</li></ul>",
    featured: true,
    published: true,
    displayOrder: 1,
    coverMediaId: null,
    seoTitle: "Business Website | Eknath Changade",
    seoDescription:
      "Business websites for shops, clinics and service providers with mobile-friendly pages, contact form, WhatsApp button and basic SEO.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-admin-panel",
    slug: "admin-panel-and-management-system",
    title: "Admin Panel & Management System",
    shortDescription:
      "For teams still managing work in Excel or notebooks.",
    includesText: "secure login, dashboard, records, search, reports.",
    includes: ["Secure login", "Dashboard", "Records", "Search", "Reports"],
    benefits: [
      "Centralize scattered spreadsheets into one reliable web application",
      "Protect sensitive business records with authenticated role-based access",
      "Find customer, order, or inventory records in seconds with search and filters",
    ],
    technologies: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "React.js", "MySQL"],
    deliverables: [
      "Secure authentication & role-based access",
      "CRUD modules for your core business records",
      "Search, filters, and summary dashboard",
      "Database schema and deployment handover",
    ],
    timeline: "Scoped in milestones and confirmed with your written quote.",
    requirements: [
      "Current spreadsheet/workflow examples or list of fields you track",
      "User roles needed (e.g., Admin, Staff)",
      "Key reports or summaries you want to see",
    ],
    faqs: [
      {
        question: "Can different staff members have different permissions?",
        answer: "Yes. Role-based access control can restrict modules and actions per role.",
      },
    ],
    techNote: "Java · Spring Boot · Spring Security · MySQL · React.js",
    iconKey: "layout-dashboard",
    descriptionHtml:
      "<p>Built for teams still managing daily work in Excel sheets or notebooks who want everything organized in one simple place.</p><ul><li>Secure login for you and your team</li><li>Dashboard to see key updates at a glance</li><li>Records organized clearly instead of scattered files</li><li>Search to find what you need quickly</li><li>Reports to keep track of your work</li></ul>",
    featured: true,
    published: true,
    displayOrder: 2,
    coverMediaId: null,
    seoTitle: "Admin Panel & Management System | Eknath Changade",
    seoDescription:
      "Admin panels and management systems with secure login, dashboard, records, search and reports for teams moving off Excel or notebooks.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-booking-ordering",
    slug: "booking-and-online-ordering",
    title: "Booking & Online Ordering",
    shortDescription:
      "For businesses that take appointments or orders.",
    includesText: "booking or order form, status tracking, admin view.",
    includes: ["Booking or order form", "Status tracking", "Admin view"],
    benefits: [
      "Reduce back-and-forth phone calls with structured online requests",
      "Keep every appointment or order status visible to your team",
      "Smooth mobile-friendly experience for returning customers",
    ],
    technologies: ["React.js", "Spring Boot", "REST APIs", "MySQL"],
    deliverables: [
      "Mobile-friendly booking or order submission flow",
      "Status tracking workflow (Pending, Confirmed, Completed, etc.)",
      "Admin management view for reviewing incoming requests",
    ],
    timeline: "Confirmed in your written quote once workflow steps are agreed.",
    requirements: [
      "List of services/items available for booking or ordering",
      "Information you need from customers at checkout/booking",
      "Notification or status workflow preferences",
    ],
    faqs: [
      {
        question: "Do I have to include online payments right away?",
        answer: "No. You can start with request/order tracking and add payment gateway integration later only if required.",
      },
    ],
    techNote: "React.js · Spring Boot · MySQL · REST APIs",
    iconKey: "calendar-check",
    descriptionHtml:
      "<p>Built for businesses that take appointments or orders and want a smoother flow for both customers and staff.</p><ul><li>Simple booking or order form that works on mobile</li><li>Status tracking so requests are easy to follow</li><li>Admin view to review and manage incoming bookings or orders</li></ul>",
    featured: true,
    published: true,
    displayOrder: 3,
    coverMediaId: null,
    seoTitle: "Booking & Online Ordering | Eknath Changade",
    seoDescription:
      "Booking and online ordering systems with a booking or order form, status tracking and an admin view.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-backend-api-help",
    slug: "backend-api-and-existing-project-help",
    title: "Backend API & Existing Project Help",
    shortDescription:
      "For startups and teams with an existing app.",
    includesText: "Spring Boot APIs, database work, bug fixes, new features.",
    includes: ["Spring Boot APIs", "Database work", "Bug fixes", "New features"],
    benefits: [
      "Clean, documented REST endpoints ready for web or mobile clients",
      "Safer authentication, validation, and database queries",
      "Faster delivery on backlog bugs and feature requests after code review",
    ],
    technologies: ["Java", "Spring Boot", "Spring Security", "Hibernate", "REST APIs", "MySQL", "MongoDB", "Postman"],
    deliverables: [
      "Structured REST API endpoints with DTO validation",
      "Database schema improvements or query fixes",
      "Tested bug fixes and Postman verification",
    ],
    timeline: "Estimated after reviewing the existing codebase and task list.",
    requirements: [
      "Repository access or relevant code excerpts for initial review",
      "Description of endpoints, bugs, or features needed",
    ],
    faqs: [
      {
        question: "Can you work inside an existing repository?",
        answer: "Yes. I review the code structure first, then confirm scope, effort, and milestones before making changes.",
      },
    ],
    techNote: "Java · Spring Boot · REST APIs · MySQL · MongoDB · Postman",
    iconKey: "server",
    descriptionHtml:
      "<p>Built for startups and teams who already have an app and need backend APIs, database work, bug fixes, or new features after a code review.</p><ul><li>Spring Boot APIs built cleanly for your app</li><li>Database work to keep data organized</li><li>Bug fixes for existing projects</li><li>New features added after reviewing your current code</li></ul>",
    featured: true,
    published: true,
    displayOrder: 4,
    coverMediaId: null,
    seoTitle: "Backend API & Existing Project Help | Eknath Changade",
    seoDescription:
      "Spring Boot APIs, database work, bug fixes and new features for startups and teams with an existing Java, Spring Boot, MySQL or React app.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-full-stack-web",
    slug: "full-stack-web-development",
    title: "Full Stack Web Development",
    shortDescription:
      "End-to-end custom web applications combining React frontends with Java Spring Boot backends.",
    includesText: "architecture, React UI, Spring Boot backend, database, deployment.",
    includes: [
      "End-to-end architecture",
      "React.js frontend",
      "Spring Boot backend",
      "Database & deployment",
    ],
    benefits: [
      "One developer responsible for UI, APIs, database, and handover",
      "Consistent data contracts between frontend and backend",
      "Clean, maintainable codebase designed for future growth",
    ],
    technologies: ["Java", "Spring Boot", "Spring Security", "React.js", "Redux", "MySQL", "MongoDB", "Git"],
    deliverables: [
      "Frontend + backend application code",
      "Database schema & authentication",
      "API documentation & deployment handover",
    ],
    timeline: "Delivered in reviewed milestones; timeline provided in your written quote.",
    requirements: [
      "Core business goal and user roles",
      "List of must-have features for version 1",
    ],
    faqs: [
      {
        question: "Do I get full source code ownership?",
        answer: "Yes. Source code is maintained in Git and handed over cleanly upon completion.",
      },
    ],
    techNote: "Java · Spring Boot · React.js · Redux · MySQL / MongoDB",
    iconKey: "layers",
    descriptionHtml:
      "<p>Custom web applications engineered from database to browser using Java, Spring Boot, and React.js—built for real workflows, security, and maintainability.</p>",
    featured: false,
    published: true,
    displayOrder: 5,
    coverMediaId: null,
    seoTitle: "Full Stack Web Development | Eknath Changade",
    seoDescription:
      "Full stack web application development with Java, Spring Boot, React.js, MySQL, and MongoDB for startups and businesses.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-java-spring-boot",
    slug: "java-spring-boot-development",
    title: "Java & Spring Boot Development",
    shortDescription:
      "Secure, structured backend services using Java, Spring Boot, Spring Security, and JPA/Hibernate.",
    includesText: "Spring Boot services, Spring Security, JPA/Hibernate, Maven builds.",
    includes: [
      "Layered Spring Boot architecture",
      "Spring Security & JWT auth",
      "Spring Data JPA & Hibernate",
      "Maven build setup",
    ],
    benefits: [
      "Reliable, strongly typed backend built on the Java ecosystem",
      "Clean separation across controllers, services, DTOs, and repositories",
      "Security-first authentication and validation",
    ],
    technologies: ["Java", "Core Java", "Advanced Java", "Spring Boot", "Spring Security", "Spring Data JPA", "Hibernate", "Maven"],
    deliverables: [
      "Production-structured Spring Boot codebase",
      "Validated endpoints and exception handling",
      "Database mappings and configuration guide",
    ],
    timeline: "Confirmed in your written quote after scope review.",
    requirements: [
      "Functional requirements or existing Java service repository",
      "Target database and authentication rules",
    ],
    faqs: [
      {
        question: "Do you handle both new Spring Boot apps and legacy updates?",
        answer: "Yes, after reviewing the project dependencies and scope.",
      },
    ],
    techNote: "Java · Spring Boot · Spring Security · Hibernate · Maven",
    iconKey: "server",
    descriptionHtml:
      "<p>Backend engineering powered by Java, Spring Boot, Spring Security, Spring Data JPA, and Hibernate—designed for clarity, security, and clean maintenance.</p>",
    featured: false,
    published: true,
    displayOrder: 6,
    coverMediaId: null,
    seoTitle: "Java & Spring Boot Development | Eknath Changade",
    seoDescription:
      "Java and Spring Boot backend development with Spring Security, Hibernate, Spring Data JPA, and REST APIs.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-react-frontend",
    slug: "react-frontend-development",
    title: "React Frontend Development",
    shortDescription:
      "Fast, responsive, accessible interfaces built with React.js, JavaScript ES6+, and Redux.",
    includesText: "responsive React UI, state management, API integration, accessibility.",
    includes: [
      "Reusable React components",
      "Responsive mobile-first UI",
      "REST API integration",
      "Redux state management",
    ],
    benefits: [
      "Consistent visual experience from 320px phones to desktop monitors",
      "Smooth interactions without sluggish re-renders or layout shift",
      "Clean API integration with loading, empty, and error states",
    ],
    technologies: ["React.js", "JavaScript (ES6+)", "Redux", "HTML5", "CSS3"],
    deliverables: [
      "Modular React component structure",
      "Responsive layouts & accessible forms",
      "Connected API data layer with clear UI states",
    ],
    timeline: "Estimated based on screen count and API readiness.",
    requirements: [
      "Design references/wireframes or feature list",
      "API endpoints (if connecting to an existing backend)",
    ],
    faqs: [
      {
        question: "Can you improve an existing React UI?",
        answer: "Yes—including responsiveness, layout polish, state cleanup, and performance fixes.",
      },
    ],
    techNote: "React.js · JavaScript (ES6+) · Redux · HTML5 · CSS3",
    iconKey: "code",
    descriptionHtml:
      "<p>Modern React.js interfaces crafted with clean component architecture, responsive design, accessible interactions, and reliable REST API integration.</p>",
    featured: false,
    published: true,
    displayOrder: 7,
    coverMediaId: null,
    seoTitle: "React Frontend Development | Eknath Changade",
    seoDescription:
      "Responsive, accessible React.js frontend development with Redux state management and REST API integration.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-ecommerce",
    slug: "ecommerce-development",
    title: "E-commerce Development",
    shortDescription:
      "Product catalogs, carts, order workflows, and admin dashboards tailored to your store.",
    includesText: "catalog & filters, cart, order tracking, admin management.",
    includes: [
      "Product catalog & search",
      "Cart & order checkout flow",
      "Order status management",
      "Admin product & order panel",
    ],
    benefits: [
      "Give customers a fast, straightforward browsing experience on mobile",
      "Manage products, categories, and incoming orders from one admin panel",
      "Scale gradually without lock-in to rigid page builders",
    ],
    technologies: ["React.js", "Java", "Spring Boot", "MySQL", "MongoDB", "REST APIs"],
    deliverables: [
      "Storefront UI (listings, details, cart, checkout)",
      "Order & inventory management backend",
      "Admin dashboard for products and order status",
    ],
    timeline: "Scoped in milestones based on catalog complexity and integrations.",
    requirements: [
      "Product categories and sample product data",
      "Checkout/shipping/payment workflow preferences",
    ],
    faqs: [
      {
        question: "Can I add payment gateway integration later?",
        answer: "Yes. Payment webhook integrations are added only when required and verified securely.",
      },
    ],
    techNote: "React.js · Spring Boot · MySQL / MongoDB · REST APIs",
    iconKey: "shopping-bag",
    descriptionHtml:
      "<p>Custom e-commerce web applications built around clean product discovery, mobile-friendly ordering, and practical admin tools.</p>",
    featured: false,
    published: true,
    displayOrder: 8,
    coverMediaId: null,
    seoTitle: "E-commerce Development | Eknath Changade",
    seoDescription:
      "Custom e-commerce web platforms with product catalogs, carts, order workflows, and admin dashboards.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-database-design",
    slug: "database-design-and-integration",
    title: "Database Design & Integration",
    shortDescription:
      "Clean relational and NoSQL schemas, indexing, and query optimization with MySQL and MongoDB.",
    includesText: "schema modeling, indexing, SQL queries, safe data migrations.",
    includes: [
      "Normalized MySQL schemas",
      "MongoDB document modeling",
      "Query & index optimization",
      "JPA / Hibernate integration",
    ],
    benefits: [
      "Eliminate duplicate records and fragile spreadsheet-style data",
      "Speed up slow search, list, and reporting screens with proper indexes",
      "Maintain reliable backups and non-destructive schema updates",
    ],
    technologies: ["MySQL", "SQL", "MongoDB", "Spring Data JPA", "Hibernate"],
    deliverables: [
      "Schema design documentation",
      "Index & query optimization changes",
      "Safe migration checklist preserving existing data",
    ],
    timeline: "Confirmed after reviewing existing schema or data requirements.",
    requirements: [
      "Current schema or description of entities/relationships",
      "Slow queries or reporting issues if optimizing an existing app",
    ],
    faqs: [
      {
        question: "Will my existing production data stay safe?",
        answer: "Yes. I avoid destructive schema changes and plan backups before modifying existing databases.",
      },
    ],
    techNote: "MySQL · SQL · MongoDB · Hibernate · Spring Data JPA",
    iconKey: "database",
    descriptionHtml:
      "<p>Practical database design and integration for MySQL and MongoDB—focused on clean relationships, indexing, data integrity, and maintainable queries.</p>",
    featured: false,
    published: true,
    displayOrder: 9,
    coverMediaId: null,
    seoTitle: "Database Design & Integration | Eknath Changade",
    seoDescription:
      "MySQL, SQL, and MongoDB database schema design, indexing, query optimization, and JPA/Hibernate integration.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-maintenance-support",
    slug: "website-maintenance-and-optimization",
    title: "Website Maintenance & Optimization",
    shortDescription:
      "Ongoing bug fixes, security updates, performance tuning, and technical support.",
    includesText: "bug fixes, dependency updates, speed checks, technical support.",
    includes: [
      "Bug fixes & issue triage",
      "Security & dependency updates",
      "Performance & SEO checks",
      "Ongoing technical support",
    ],
    benefits: [
      "Keep existing websites and apps fast, secure, and dependable",
      "Fix small problems before they disrupt customers",
      "Direct developer support without agency handoffs",
    ],
    technologies: ["React.js", "Java", "Spring Boot", "MySQL", "MongoDB", "Git", "GitHub"],
    deliverables: [
      "Root-cause fixes and regression checks",
      "Updated packages and security header reviews",
      "Clear summary of every change applied",
    ],
    timeline: "Quoted per task or on an agreed ongoing maintenance scope.",
    requirements: [
      "Repository access and issue list or monitoring goals",
      "Preferred support cadence",
    ],
    faqs: [
      {
        question: "Can I hire you just for bug fixing and technical support?",
        answer: "Yes. One-off bug fixes and targeted optimizations are available after an initial code review.",
      },
    ],
    techNote: "Bug Fixes · Performance · Security · Support",
    iconKey: "wrench",
    descriptionHtml:
      "<p>Keep your existing website or web application running smoothly with targeted bug fixes, security updates, performance checks, and dependable technical support.</p>",
    featured: false,
    published: true,
    displayOrder: 10,
    coverMediaId: null,
    seoTitle: "Website Maintenance, Bug Fixing & Support | Eknath Changade",
    seoDescription:
      "Website maintenance, bug fixing, performance optimization, security updates, and technical support for React and Spring Boot applications.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
  {
    id: "srv-bug-fixing-support",
    slug: "bug-fixing-and-technical-support",
    title: "Bug Fixing & Technical Support",
    shortDescription:
      "Focused debugging, root-cause fixes, and hands-on support for Java, Spring Boot, MySQL, and React apps.",
    includesText: "issue diagnosis, root-cause fixes, regression checks, deployment help.",
    includes: [
      "Issue diagnosis",
      "Root-cause bug fixes",
      "Regression verification",
      "Technical guidance",
    ],
    benefits: [
      "Resolve production issues cleanly instead of applying fragile patches",
      "Protect existing data and workflows with focused, tested changes",
      "Clear written explanation of the cause and fix for your team",
    ],
    technologies: ["Java", "Spring Boot", "React.js", "MySQL", "MongoDB", "Postman", "Git"],
    deliverables: [
      "Reproduced and verified root-cause fix",
      "Clean Git diff ready for review",
      "Short summary of tests performed and follow-up recommendations",
    ],
    timeline: "Estimated after reviewing the bug report and codebase.",
    requirements: [
      "Steps to reproduce or error logs",
      "Repository access for the affected modules",
    ],
    faqs: [
      {
        question: "Can you fix a single urgent bug without a long-term contract?",
        answer: "Yes. Targeted single-issue debugging and fixes can be quoted individually after reviewing the issue.",
      },
    ],
    techNote: "Java · Spring Boot · React.js · MySQL · MongoDB",
    iconKey: "wrench",
    descriptionHtml:
      "<p>Targeted debugging and technical support for existing Java, Spring Boot, React.js, and database applications—focused on root-cause fixes, clean diffs, and reliable handover.</p>",
    featured: false,
    published: true,
    displayOrder: 11,
    coverMediaId: null,
    seoTitle: "Bug Fixing & Technical Support | Eknath Changade",
    seoDescription:
      "Root-cause bug fixing and technical support for Java, Spring Boot, React.js, MySQL, and MongoDB applications.",
    updatedAt: "2026-12-28T00:00:00Z",
  },
];

export const SERVICE_PROCESS_STEPS = [
  "Talk",
  "Scope & price",
  "Build in milestones",
  "Launch & handover",
];

export const SERVICE_FAQS = [
  {
    question: "How much will it cost?",
    answer:
      "It depends on the features. Starting packages are ₹8,000 for a Business Website, ₹25,000 for a Web Application, and ₹50,000 for Custom Development. You get a written quote before work starts.",
  },
  {
    question: "How long will it take?",
    answer: "I give a timeline with the quote based on your agreed scope and content readiness.",
  },
  {
    question: "Do I need to know anything technical?",
    answer: "No. Just explain how your business works.",
  },
  {
    question: "Do you work with existing projects?",
    answer: "Yes, after I review the code.",
  },
  {
    question: "Who is Eknath Changade?",
    answer:
      "Eknath Changade is a Freelance Java & React Developer based in Pune, Maharashtra, India, who builds business websites, admin panels, booking/ordering systems, e-commerce stores, and Spring Boot REST APIs.",
  },
  {
    question: "How do I start a project?",
    answer:
      "Share your requirements through the Quote form, Contact page, email, or WhatsApp. You receive a clear scope, deliverables list, and written quote before coding starts.",
  },
];

export const JOB_SEEKING_PATTERN =
  /join within 15 days|engineering roles?|developer roles?|full[- ]time roles?|open to roles?|job details|looking for a job|notice period|immediate joiner/i;

export function cleanSocialUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    for (const key of Array.from(parsed.searchParams.keys())) {
      if (key.toLowerCase().startsWith("utm_")) parsed.searchParams.delete(key);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

export function resolveLinkedInUrl(profile) {
  const visibleSocials = (profile?.socialLinks || []).filter(
    (l) => l.visible && l.url,
  );
  const entry = visibleSocials.find(
    (l) =>
      l.platform?.toLowerCase() === "linkedin" ||
      l.label?.toLowerCase() === "linkedin" ||
      l.url.toLowerCase().includes("linkedin.com"),
  );
  return cleanSocialUrl(entry?.url) || DEFAULT_LINKEDIN_URL;
}

export function resolveGithubUrl(profile) {
  const visibleSocials = (profile?.socialLinks || []).filter(
    (l) => l.visible && l.url,
  );
  const entry = visibleSocials.find(
    (l) =>
      l.platform?.toLowerCase() === "github" ||
      l.label?.toLowerCase() === "github" ||
      l.url.toLowerCase().includes("github.com"),
  );
  return cleanSocialUrl(entry?.url);
}

export function resolveWhatsAppUrl(profile) {
  const visibleSocials = (profile?.socialLinks || []).filter(
    (l) => l.visible && l.url,
  );
  const whatsappSocial = visibleSocials.find(
    (link) =>
      link.platform?.toLowerCase() === "whatsapp" ||
      link.label?.toLowerCase() === "whatsapp",
  );
  return cleanSocialUrl(whatsappSocial?.url) || DEFAULT_WHATSAPP_URL;
}

export function sanitizeSiteCopy(value, fallback) {
  if (!value || typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed || JOB_SEEKING_PATTERN.test(trimmed)) return fallback;
  return trimmed;
}

export function isDemoProject(project) {
  if (!project) return false;
  if (project.isDemo === true || project.isConcept === true) return true;
  const label = `${project.clientName || ""} ${project.projectType || ""}`.toLowerCase();
  return (
    label.includes("personal project") ||
    /\bdemo\b/.test(label) ||
    /\bconcept\b/.test(label) ||
    /\bpractice\b/.test(label)
  );
}

export function isApiPackage(pkg) {
  if (!pkg) return false;
  const haystack = `${pkg.name || ""} ${pkg.slug || ""}`.toLowerCase();
  return (
    /\bapi\b|\bbackend\b/.test(haystack) &&
    !haystack.includes("full stack") &&
    !haystack.includes("professional web")
  );
}

export function shouldHidePackageFeature(pkg, featureText) {
  if (!isApiPackage(pkg) || !featureText) return false;
  return /react\s+portal/i.test(featureText);
}

export function formatPackageTitle(pkg) {
  const name = (pkg?.name || "").trim();
  const slug = (pkg?.slug || "").toLowerCase();
  if (slug === "small-business-website" || /^small business website$/i.test(name)) {
    return "Business Website";
  }
  if (slug === "starter-website" || /^starter website$/i.test(name)) {
    return "Business Website";
  }
  if (
    slug === "professional-web-application" ||
    /professional web application/i.test(name)
  ) {
    return "Web Application";
  }
  if (
    slug === "full-stack-custom-development" ||
    /full stack custom development/i.test(name)
  ) {
    return "Custom Development";
  }
  return name;
}

export function extractPackageMeta(pkg) {
  const features = Array.isArray(pkg?.features) ? pkg.features : [];
  const findText = (regex) =>
    features.find((f) => f?.included && regex.test(f.featureText || ""))
      ?.featureText || null;

  const isConfirmed = (val) =>
    Boolean(val && typeof val === "string" && !/confirmed with quote/i.test(val));

  const rawRevisions = pkg?.revisions || findText(/\brevisions?\b/i);
  const rawTimeline =
    pkg?.timeline ||
    pkg?.deliveryTime ||
    findText(/\bdelivery\b|\btimeline\b|\bweeks?\b|\bdays?\b/i);
  const rawSupport =
    pkg?.support ||
    pkg?.supportDuration ||
    findText(/\bdeployment\b|\bsupport\b|\bmaintenance\b|\bhandover\b/i);
  const rawPaymentTerms =
    pkg?.paymentTerms ||
    findText(/\bpayment\b|\badvance\b|\bmilestone\b|\binstallment\b/i);

  const revisions = isConfirmed(rawRevisions) ? rawRevisions : null;
  const timeline = isConfirmed(rawTimeline) ? rawTimeline : null;
  const support = isConfirmed(rawSupport) ? rawSupport : null;
  const paymentTerms = isConfirmed(rawPaymentTerms) ? rawPaymentTerms : null;

  const rows = [
    timeline ? { label: "Timeline", value: timeline } : null,
    revisions ? { label: "Revisions", value: revisions } : null,
    support ? { label: "Support", value: support } : null,
    paymentTerms ? { label: "Payment terms", value: paymentTerms } : null,
  ].filter(Boolean);

  const usedFeatureTexts = new Set(
    rows.map((row) => row.value.trim().toLowerCase()),
  );

  return {
    timeline: timeline || "Confirmed with quote",
    revisions: revisions || "Confirmed with quote",
    support: support || "Confirmed with quote",
    paymentTerms: paymentTerms || "Confirmed with quote",
    rows,
    usedFeatureTexts,
  };
}
