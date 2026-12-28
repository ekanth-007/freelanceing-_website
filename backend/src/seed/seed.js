import bcrypt from "bcryptjs";
import { connectDB, disconnectDB } from "../config/db.js";
import { assertSeedEnv, env } from "../config/env.js";
import { Admin } from "../models/Admin.js";
import { Faq } from "../models/Faq.js";
import { PortfolioProject } from "../models/PortfolioProject.js";
import { PricingPackage } from "../models/PricingPackage.js";
import { Profile } from "../models/Profile.js";
import { Service } from "../models/Service.js";
import { Technology } from "../models/Technology.js";
import { WebsiteSettings } from "../models/WebsiteSettings.js";
import { WorkProcessStep } from "../models/WorkProcessStep.js";

async function seed() {
  assertSeedEnv();
  await connectDB();

  // 1. Admin account (password must come strictly from ADMIN_PASSWORD in backend/.env)
  const existingAdmin = await Admin.findOne({ email: env.adminEmail.toLowerCase() });
  if (!existingAdmin) {
    if (!env.adminPassword || env.adminPassword.length < 12) {
      throw new Error(
        "Set ADMIN_PASSWORD (at least 12 characters) in backend/.env before creating the admin account.",
      );
    }
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await Admin.create({
      name: env.adminName,
      email: env.adminEmail.toLowerCase(),
      passwordHash,
      role: "ADMIN",
      forcePasswordChange: false,
    });
    console.log(`Created admin user: ${env.adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${env.adminEmail}`);
  }

  // 2. Website settings
  await WebsiteSettings.findOneAndUpdate(
    { singletonKey: "default" },
    {
      $setOnInsert: {
        singletonKey: "default",
        siteTitle: "Eknath Changade",
        siteDescription:
          "Business websites, admin panels, booking/order systems, and REST APIs built with Spring Boot and React for small businesses and startups.",
        siteUrl: env.publicSiteUrl,
        contactEmail: env.adminEmail,
        contactPhone: "",
        defaultSeoTitle: "Eknath Changade — Business Websites, Admin Panels & REST APIs",
        defaultSeoDescription:
          "Business websites, admin panels, booking/order systems, and REST APIs built with Spring Boot and React for small businesses and startups.",
        privacyPolicyHtml: "",
        timezone: "Asia/Kolkata",
        defaultCurrency: "INR",
      },
    },
    { upsert: true },
  );

  // 3. Profile
  const skills = [
    ["Java", "Backend"],
    ["Core Java", "Backend"],
    ["Advanced Java", "Backend"],
    ["Spring Boot", "Backend"],
    ["Spring Security", "Backend"],
    ["Spring Data JPA", "Backend"],
    ["Hibernate", "Backend"],
    ["REST APIs", "Backend"],
    ["React.js", "Frontend"],
    ["JavaScript (ES6+)", "Frontend"],
    ["HTML5", "Frontend"],
    ["CSS3", "Frontend"],
    ["Redux", "Frontend"],
    ["MySQL", "Database"],
    ["MongoDB", "Database"],
    ["SQL", "Database"],
    ["Git", "Tools"],
    ["GitHub", "Tools"],
    ["Maven", "Tools"],
    ["Postman", "Tools"],
  ];

  await Profile.findOneAndUpdate(
    { singletonKey: "default" },
    {
      $setOnInsert: {
        singletonKey: "default",
        fullName: "Eknath Changade",
        professionalTitle: "Freelance Java & React Developer",
        tagline: "Freelance Java & React Developer · Pune",
        summary:
          "Hi, I'm Eknath, a freelance Java and React developer in Pune. I build clean business websites, simple admin panels, and booking or ordering systems.",
        biographyHtml:
          "<p>I studied Information Technology and trained in Full Stack Java. I enjoy turning messy, manual work into simple screens that people can actually use.</p>",
        email: env.adminEmail,
        phone: "",
        location: "Pune, Maharashtra, India",
        timezone: "Asia/Kolkata",
        yearsExperience: 1,
        profileImageId: "/profile.jpg",
        resumeMediaId: null,
        skills: skills.map(([name, category], idx) => ({
          name,
          category,
          proficiency: "Advanced",
          featured: idx === 0,
          displayOrder: idx,
        })),
        experiences: [],
        education: [
          {
            institution: "Anuradha Engineering College",
            degree: "Bachelor of Engineering (B.E.)",
            fieldOfStudy: "Information Technology",
            descriptionHtml:
              "<p>Completed Bachelor of Engineering in Information Technology from Anuradha Engineering College, Chikhli, Maharashtra.</p>",
            startDate: "2019-07-10",
            endDate: "2023-05-05",
            displayOrder: 0,
          },
        ],
        socialLinks: [
          ...(env.linkedinUrl
            ? [
                {
                  platform: "LinkedIn",
                  label: "LinkedIn",
                  url: env.linkedinUrl,
                  displayOrder: 0,
                  visible: true,
                },
              ]
            : []),
          ...(env.whatsappUrl
            ? [
                {
                  platform: "WhatsApp",
                  label: "WhatsApp",
                  url: env.whatsappUrl,
                  displayOrder: 1,
                  visible: true,
                },
              ]
            : []),
        ],
      },
    },
    { upsert: true },
  );

  // 4. Technologies
  for (let i = 0; i < skills.length; i += 1) {
    const [name, category] = skills[i];
    await Technology.findOneAndUpdate(
      { name },
      { $setOnInsert: { name, category, active: true, displayOrder: i } },
      { upsert: true },
    );
  }

  // 5. Services (4 freelance-first services)
  const services = [
    {
      slug: "business-website",
      title: "Business Website",
      shortDescription: "For shops, clinics and service providers who need to be found online.",
      includesText: "mobile-friendly pages, contact form, WhatsApp button, basic SEO.",
      includes: ["Mobile-friendly pages", "Contact form", "WhatsApp button", "Basic SEO"],
      techNote: null,
      iconKey: "globe",
      descriptionHtml:
        "<p>Built for shops, clinics and service providers who need a clear, reliable presence online so customers can understand what you offer and reach you easily.</p><ul><li>Mobile-friendly pages that read cleanly on phones and computers</li><li>Contact form so inquiries reach you directly</li><li>WhatsApp button for quick customer messages</li><li>Basic SEO setup to help people find your site</li></ul>",
      featured: true,
      published: true,
      displayOrder: 1,
      seoTitle: "Business Website | Eknath Changade",
      seoDescription:
        "Business websites for shops, clinics and service providers with mobile-friendly pages, contact form, WhatsApp button and basic SEO.",
    },
    {
      slug: "admin-panel-and-management-system",
      title: "Admin Panel & Management System",
      shortDescription: "For teams still managing work in Excel or notebooks.",
      includesText: "secure login, dashboard, records, search, reports.",
      includes: ["Secure login", "Dashboard", "Records", "Search", "Reports"],
      techNote: null,
      iconKey: "layout-dashboard",
      descriptionHtml:
        "<p>Built for teams still managing daily work in Excel sheets or notebooks who want everything organized in one simple place.</p><ul><li>Secure login for you and your team</li><li>Dashboard to see key updates at a glance</li><li>Records organized clearly instead of scattered files</li><li>Search to find what you need quickly</li><li>Reports to keep track of your work</li></ul>",
      featured: true,
      published: true,
      displayOrder: 2,
      seoTitle: "Admin Panel & Management System | Eknath Changade",
      seoDescription:
        "Admin panels and management systems with secure login, dashboard, records, search and reports.",
    },
    {
      slug: "booking-and-online-ordering",
      title: "Booking & Online Ordering",
      shortDescription: "For businesses that take appointments or orders.",
      includesText: "booking or order form, status tracking, admin view.",
      includes: ["Booking or order form", "Status tracking", "Admin view"],
      techNote: null,
      iconKey: "calendar-check",
      descriptionHtml:
        "<p>Built for businesses that take appointments or orders and want a smoother flow for both customers and staff.</p><ul><li>Simple booking or order form that works on mobile</li><li>Status tracking so requests are easy to follow</li><li>Admin view to review and manage incoming bookings or orders</li></ul>",
      featured: true,
      published: true,
      displayOrder: 3,
      seoTitle: "Booking & Online Ordering | Eknath Changade",
      seoDescription:
        "Booking and online ordering systems with a booking or order form, status tracking and an admin view.",
    },
    {
      slug: "backend-api-and-existing-project-help",
      title: "Backend API & Existing Project Help",
      shortDescription: "For startups and teams with an existing app.",
      includesText: "Spring Boot APIs, database work, bug fixes, new features.",
      includes: ["Spring Boot APIs", "Database work", "Bug fixes", "New features"],
      techNote: "Java, Spring Boot, MySQL, React",
      iconKey: "server",
      descriptionHtml:
        "<p>Built for startups and teams who already have an app and need backend APIs, database work, bug fixes, or new features after a code review.</p><ul><li>Spring Boot APIs built cleanly for your app</li><li>Database work to keep data organized</li><li>Bug fixes for existing projects</li><li>New features added after reviewing your current code</li></ul>",
      featured: true,
      published: true,
      displayOrder: 4,
      seoTitle: "Backend API & Existing Project Help | Eknath Changade",
      seoDescription:
        "Spring Boot APIs, database work, bug fixes and new features for startups and teams with an existing app.",
    },
  ];
  for (const service of services) {
    await Service.findOneAndUpdate(
      { slug: service.slug },
      { $setOnInsert: service },
      { upsert: true },
    );
  }

  // 6. Portfolio projects (marked clearly as Demo / Concept — no invented client claims)
  const techDocs = await Technology.find();
  const techByName = new Map(techDocs.map((t) => [t.name, { id: String(t._id), name: t.name }]));
  const pickTech = (names) => names.map((n) => techByName.get(n)).filter(Boolean);

  const projects = [
    {
      slug: "career-connect-portal",
      title: "Career Connect Portal",
      shortDescription:
        "A full-stack recruitment platform connecting job seekers and recruiters with secure authentication, job listings, application management, and role-based dashboards.",
      solution:
        "Built a full-stack recruitment web app with role-based dashboards for job seekers, recruiters, and admins.",
      features: [
        "Secure login and JWT-based authorization",
        "Role-based access for job seekers, recruiters, and administrators",
        "Job posting, listings, and application status tracking",
        "Dedicated dashboards for each role",
      ],
      descriptionHtml:
        "<p>A full-stack recruitment platform built to simplify the hiring workflow for job seekers and recruiters.</p>",
      clientName: "Personal Project",
      projectType: "Full Stack Web Application",
      isDemo: true,
      projectUrl: "https://mini-project-green-seven.vercel.app/",
      completedAt: "2025-01-02",
      featured: true,
      published: true,
      displayOrder: 1,
      coverMediaId: "/projects/career-connect-portal.jpg",
      technologies: pickTech(["Java", "Spring Boot", "React.js", "MySQL"]),
      seoTitle: "Career Connect Portal | Eknath Changade",
      seoDescription:
        "Demo full-stack recruitment platform built with Java, Spring Boot, React.js, and MySQL.",
    },
    {
      slug: "hospital-management-system",
      title: "Hospital Management System",
      shortDescription:
        "A healthcare management web application designed to streamline hospital operations, patient management, appointments, and administrative workflows.",
      solution:
        "Designed a structured backend and workflow interface for organizing patient records, appointments, and daily operations.",
      features: [
        "Structured Java and Spring Boot backend",
        "REST API integration with MySQL database",
        "Organized administrative workflow interface",
      ],
      descriptionHtml:
        "<p>Personal software project focused on organizing healthcare administration, patient records, appointments, and daily workflows.</p>",
      clientName: "Personal Project",
      projectType: "Healthcare Management System",
      isDemo: true,
      projectUrl: null,
      featured: true,
      published: true,
      displayOrder: 2,
      coverMediaId: "/projects/hospital-management-system.jpg",
      technologies: pickTech(["Java", "Spring Boot", "MySQL", "REST APIs"]),
      seoTitle: "Hospital Management System | Eknath Changade",
      seoDescription:
        "Demo Hospital Management System built with Java, Spring Boot, and MySQL.",
    },
    {
      slug: "pdf-to-word-converter",
      title: "PDF-to-Word Converter",
      shortDescription: "A web application for converting PDF documents into editable Word files.",
      descriptionHtml:
        "<p>A utility web project focused on simple document conversion workflows.</p>",
      clientName: "Personal Project",
      projectType: "Web Application",
      isDemo: true,
      featured: true,
      published: true,
      displayOrder: 3,
      coverMediaId: "/projects/pdf-to-word-converter.svg",
      seoTitle: "PDF-to-Word Converter | Eknath Changade",
      seoDescription: "Demo PDF-to-Word Converter project by Eknath Changade.",
    },
    {
      slug: "physiotherapy-website-application",
      title: "Physiotherapy Website & Application",
      shortDescription:
        "A website and web application concept for physiotherapy services and workflows.",
      descriptionHtml:
        "<p>Web application concept designed around physiotherapy services and appointment workflows.</p>",
      clientName: "Personal Project",
      projectType: "Web Application",
      isDemo: true,
      featured: false,
      published: true,
      displayOrder: 4,
      coverMediaId: "/projects/physiotherapy-website.svg",
      seoTitle: "Physiotherapy Website & Application | Eknath Changade",
      seoDescription:
        "Concept physiotherapy website and appointment application by Eknath Changade.",
    },
    {
      slug: "sacred-spiritual-ecommerce-platform",
      title: "Sacred & Spiritual E-commerce Platform",
      shortDescription:
        "An e-commerce web platform project for browsing and ordering spiritual products.",
      descriptionHtml:
        "<p>Web platform project focused on product listing and online ordering workflows.</p>",
      clientName: "Personal Project",
      projectType: "E-commerce Web Application",
      isDemo: true,
      projectUrl: "https://sacred-spiritual-e-commerce-platfor.vercel.app/",
      featured: false,
      published: true,
      displayOrder: 5,
      coverMediaId: "/projects/sacred-ecommerce-platform.jpg",
      seoTitle: "Sacred & Spiritual E-commerce Platform | Eknath Changade",
      seoDescription: "Demo e-commerce platform project by Eknath Changade.",
    },
  ];
  for (const project of projects) {
    await PortfolioProject.findOneAndUpdate(
      { slug: project.slug },
      { $setOnInsert: project },
      { upsert: true },
    );
  }

  // 7. Pricing packages (synced with frontend/src/mock_data/publicData.js — 3 merged packages)
  const packages = [
    {
      slug: "starter-website",
      name: "Business Website",
      summary: "A clean, mobile-friendly website to get your business online and capture inquiries.",
      featured: false,
      active: true,
      customQuote: false,
      displayOrder: 1,
      timeline: "7–10 days (est.)",
      revisions: "1 revision round",
      paymentTerms: "50% advance, 50% on delivery",
      prices: [{ currency: "INR", amount: 8000, billingType: "ONE_TIME", billingLabel: "per Project" }],
      features: [
        { featureText: "Up to 5 pages", included: true },
        { featureText: "Responsive design", included: true },
        { featureText: "Contact form & WhatsApp button", included: true },
        { featureText: "Basic SEO", included: true },
        { featureText: "Social links", included: true },
        { featureText: "1 revision round", included: true },
        { featureText: "Deployment support", included: true },
      ],
    },
    {
      slug: "professional-web-application",
      name: "Professional Web Application Package",
      summary:
        "Full-stack business web app with React frontend, Spring Boot backend, database, and admin dashboard.",
      featured: true,
      active: true,
      customQuote: false,
      displayOrder: 2,
      timeline: "3–4 weeks (est.)",
      revisions: "2 revision rounds",
      paymentTerms: "40% advance, 30% demo, 30% launch",
      prices: [{ currency: "INR", amount: 25000, billingType: "ONE_TIME", billingLabel: "per Project" }],
      features: [
        { featureText: "Custom React.js frontend", included: true },
        { featureText: "Java Spring Boot backend", included: true },
        { featureText: "REST API integration", included: true },
        { featureText: "MySQL database", included: true },
        { featureText: "Admin dashboard", included: true },
        { featureText: "Authentication", included: true },
        { featureText: "Deployment support", included: true },
        { featureText: "Third-party integrations", included: true },
        { featureText: "Testing & bug fixing", included: true },
        { featureText: "2 revision rounds", included: true },
        { featureText: "Responsive design", included: true },
        { featureText: "Basic SEO", included: true },
      ],
    },
    {
      slug: "full-stack-custom-development",
      name: "Full Stack Custom Development Package",
      summary:
        "Custom architecture, advanced APIs, role-based access control, and full deployment.",
      featured: false,
      active: true,
      customQuote: false,
      displayOrder: 3,
      timeline: "4–6 weeks (est.)",
      revisions: "3 revision rounds",
      paymentTerms: "Milestone-based (in quote)",
      prices: [{ currency: "INR", amount: 50000, billingType: "ONE_TIME", billingLabel: "Per Project" }],
      features: [
        { featureText: "Custom full-stack architecture", included: true },
        { featureText: "React.js frontend", included: true },
        { featureText: "Java & Spring Boot backend", included: true },
        { featureText: "Database design", included: true },
        { featureText: "Advanced API development", included: true },
        { featureText: "Admin dashboard", included: true },
        { featureText: "Role-based access control", included: true },
        { featureText: "Third-party integrations", included: true },
        { featureText: "Testing & bug fixing", included: true },
        { featureText: "Deployment support", included: true },
        { featureText: "3 revision rounds", included: true },
      ],
    },
  ];
  for (const pkg of packages) {
    await PricingPackage.findOneAndUpdate(
      { slug: pkg.slug },
      { $setOnInsert: pkg },
      { upsert: true },
    );
  }

  // 8. Work process steps
  if ((await WorkProcessStep.countDocuments()) === 0) {
    await WorkProcessStep.insertMany([
      {
        title: "Talk",
        descriptionHtml: "<p>Tell me how your business works and what you want to build or fix.</p>",
        displayOrder: 1,
        published: true,
      },
      {
        title: "Scope & price",
        descriptionHtml: "<p>We agree on features, written quote and timeline before work starts.</p>",
        displayOrder: 2,
        published: true,
      },
      {
        title: "Build in milestones",
        descriptionHtml: "<p>You see working demos along the way with regular updates.</p>",
        displayOrder: 3,
        published: true,
      },
      {
        title: "Launch & handover",
        descriptionHtml: "<p>Everything goes live and I show you how to use what I built.</p>",
        displayOrder: 4,
        published: true,
      },
    ]);
  }

  // 9. FAQs
  if ((await Faq.countDocuments()) === 0) {
    await Faq.insertMany([
      {
        question: "How much will it cost?",
        answerHtml: "<p>It depends on the features. You get a written quote before work starts.</p>",
        displayOrder: 1,
        published: true,
      },
      {
        question: "How long will it take?",
        answerHtml: "<p>I give a timeline with the quote.</p>",
        displayOrder: 2,
        published: true,
      },
      {
        question: "Do I need to know anything technical?",
        answerHtml: "<p>No. Just explain how your business works.</p>",
        displayOrder: 3,
        published: true,
      },
      {
        question: "Do you work with existing projects?",
        answerHtml: "<p>Yes, after I review the code.</p>",
        displayOrder: 4,
        published: true,
      },
    ]);
  }

  // Note: Testimonials and Blog posts intentionally remain empty until confirmed real.
  console.log("Seed completed successfully.");
  await disconnectDB();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await disconnectDB();
  process.exit(1);
});
