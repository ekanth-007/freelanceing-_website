import { isDemoProject } from "./siteConfig.js";

/**
 * Returns an accurate, honest project status label matching Master Prompt Phase 05:
 * - Completed Project
 * - Personal Project
 * - Demo Project
 * - Concept Project
 * Never labels a concept or personal demo as a completed client engagement.
 */
export function getProjectStatus(project) {
  if (!project) {
    return { label: "Personal Project", tone: "neutral", isDemo: false };
  }
  const explicit = String(project.statusLabel || project.projectStatus || "").toLowerCase();
  if (explicit === "completed project" || explicit === "completed") {
    return { label: "Completed Project", tone: "success", isDemo: false };
  }
  if (explicit === "concept project" || explicit === "concept") {
    return { label: "Concept Project", tone: "cyan", isDemo: true };
  }
  if (explicit === "demo project" || explicit === "demo") {
    return { label: "Demo Project", tone: "primary", isDemo: true };
  }
  if (explicit === "personal project" || explicit === "personal") {
    return { label: "Personal Project", tone: "neutral", isDemo: true };
  }

  const text = `${project.slug || ""} ${project.title || ""} ${project.shortDescription || ""} ${project.clientName || ""} ${project.projectType || ""}`.toLowerCase();
  if (text.includes("concept") || project.isConcept === true) {
    return { label: "Concept Project", tone: "cyan", isDemo: true };
  }
  if (project.projectUrl && isDemoProject(project)) {
    return { label: "Demo Project", tone: "primary", isDemo: true };
  }
  if (isDemoProject(project)) {
    return { label: "Personal Project", tone: "neutral", isDemo: true };
  }
  return { label: "Completed Project", tone: "success", isDemo: false };
}

const FRONTEND_TERMS = /react|html|css|tailwind|redux|javascript|typescript|vite|next|ui/i;
const DATABASE_TERMS = /mysql|mongodb|postgres|sql|redis|database|jpa|hibernate/i;
const BACKEND_TERMS = /java|spring|node|express|api|jwt|rest|maven|security|auth|backend/i;

export function splitTechnologiesByLayer(technologies = []) {
  const list = Array.isArray(technologies) ? technologies : [];
  const frontend = [];
  const backend = [];
  const database = [];
  const other = [];

  for (const tech of list) {
    const name = typeof tech === "string" ? tech : tech?.name;
    if (!name) continue;
    if (DATABASE_TERMS.test(name)) database.push(name);
    else if (FRONTEND_TERMS.test(name)) frontend.push(name);
    else if (BACKEND_TERMS.test(name)) backend.push(name);
    else other.push(name);
  }

  return { frontend, backend, database, other };
}
