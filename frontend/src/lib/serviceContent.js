export const SERVICE_SUPPLEMENTAL = {
  "business-website": {
    businessProblem:
      "Potential customers search online before calling or visiting. Without a fast, mobile-friendly website, shops, clinics, and service providers lose trust and everyday inquiries.",
    proposedSolution:
      "A clean, responsive website that clearly explains what you offer, loads quickly on phones, and makes it effortless to contact you via form, email, or WhatsApp.",
    relatedProjectSlugs: ["physiotherapy-website-application"],
  },
  "admin-panel-and-management-system": {
    businessProblem:
      "Managing customers, appointments, staff, or records inside scattered Excel sheets and WhatsApp chats creates errors, slows daily work, and makes reporting hard.",
    proposedSolution:
      "A secure web-based admin panel with role-based login, organized database records, fast search/filters, and clear summary views tailored to your workflow.",
    relatedProjectSlugs: ["hospital-management-system", "career-connect-portal"],
  },
  "booking-and-online-ordering": {
    businessProblem:
      "Taking appointments or orders purely over phone calls leads to missed requests, double bookings, and repetitive manual follow-ups.",
    proposedSolution:
      "A mobile-friendly booking or order form connected to a status-tracking workflow and admin view so both customers and staff stay in sync.",
    relatedProjectSlugs: [
      "physiotherapy-website-application",
      "sacred-spiritual-ecommerce-platform",
    ],
  },
  "backend-api-and-existing-project-help": {
    businessProblem:
      "Startups and teams with existing web or mobile apps often hit backend bottlenecks—missing REST APIs, database issues, bugs, or slow feature delivery.",
    proposedSolution:
      "Clean Java & Spring Boot REST APIs, database schema fixes, root-cause debugging, and targeted new features delivered cleanly after reviewing your codebase.",
    relatedProjectSlugs: ["career-connect-portal", "hospital-management-system"],
  },
  "ecommerce-development": {
    businessProblem:
      "Selling products manually over chat limits discovery, makes order tracking messy, and forces customers to ask for availability every time.",
    proposedSolution:
      "A structured storefront with product listings, search, cart/order checkout flow, and an admin dashboard to manage catalog items and order statuses.",
    relatedProjectSlugs: ["sacred-spiritual-ecommerce-platform"],
  },
  "website-maintenance-and-optimization": {
    businessProblem:
      "Outdated dependencies, broken forms, slow pages, or small UI bugs quietly drive visitors away from otherwise good websites.",
    proposedSolution:
      "Targeted bug fixes, dependency and security updates, responsive layout polish, and performance checks with clear summaries of every change applied.",
    relatedProjectSlugs: ["career-connect-portal", "pdf-to-word-converter"],
  },
};

export function getServiceSupplemental(service) {
  if (!service) return null;
  return (
    SERVICE_SUPPLEMENTAL[service.slug] || {
      businessProblem: service.shortDescription || "",
      proposedSolution:
        "A tailored, maintainable implementation scoped clearly around your goals and existing workflow before work starts.",
      relatedProjectSlugs: ["career-connect-portal"],
    }
  );
}
