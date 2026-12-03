// Centralized Career Pathway Image Registry
// Every one of the 20 career pathways maps to a relevant, fast-loading local visual asset
// located in /images/careers/, with automatic fallback handling.

export const FALLBACK_CAREER_IMAGE = "/images/careers/fallback.svg";
export const HERO_IMAGE = "/images/careers/hero.jpg";

export const CAREER_IMAGE_MAP = {
  // School / Post-10th pathways
  "puc-science": "/images/careers/science.jpg",
  "puc-commerce": "/images/careers/business.jpg",
  "puc-arts": "/images/careers/arts.jpg",
  "diploma-engineering": "/images/careers/engineering.jpg",
  "iti-vocational": "/images/careers/engineering.jpg",

  // College / Undergraduate pathways
  "cs-software-engineering": "/images/careers/software.jpg",
  "data-science-ai": "/images/careers/data.jpg",
  "commerce-management": "/images/careers/business.jpg",
  "digital-design-uiux": "/images/careers/uiux.jpg",
  "healthcare-allied-sciences": "/images/careers/healthcare.jpg",
  "law-legal-studies": "/images/careers/law.jpg",

  // Graduate / Professional / Career Changer pathways
  "fullstack-web-dev": "/images/careers/software.jpg",
  "cloud-devops": "/images/careers/cloud.svg",
  "cybersecurity": "/images/careers/cybersecurity.svg",
  "business-intelligence-analyst": "/images/careers/data.jpg",
  "finance-banking": "/images/careers/finance.svg",
  "ai-ml-specialist": "/images/careers/ai.jpg",
  "cloud-architect": "/images/careers/cloud.svg",
  "product-management": "/images/careers/product.svg",
  "digital-marketing-specialist": "/images/careers/marketing.svg",
};

/**
 * Returns the matched career image path for a given pathway ID or title.
 */
export function getCareerImage(careerIdOrTitle = "") {
  if (!careerIdOrTitle) return FALLBACK_CAREER_IMAGE;
  const key = String(careerIdOrTitle).toLowerCase().trim();
  if (CAREER_IMAGE_MAP[key]) return CAREER_IMAGE_MAP[key];

  // Keyword fallback for title strings
  if (key.includes("health") || key.includes("medic") || key.includes("bio")) return "/images/careers/healthcare.jpg";
  if (key.includes("cyber") || key.includes("security")) return "/images/careers/cybersecurity.svg";
  if (key.includes("cloud") || key.includes("devops") || key.includes("architect")) return "/images/careers/cloud.svg";
  if (key.includes("ai") || key.includes("machine learning") || key.includes("deep learning")) return "/images/careers/ai.jpg";
  if (key.includes("data") || key.includes("analytics") || key.includes("intelligence")) return "/images/careers/data.jpg";
  if (key.includes("software") || key.includes("web") || key.includes("computer") || key.includes("full-stack")) return "/images/careers/software.jpg";
  if (key.includes("design") || key.includes("ui") || key.includes("ux")) return "/images/careers/uiux.jpg";
  if (key.includes("finance") || key.includes("bank") || key.includes("fintech") || key.includes("account")) return "/images/careers/finance.svg";
  if (key.includes("law") || key.includes("legal")) return "/images/careers/law.jpg";
  if (key.includes("marketing") || key.includes("seo") || key.includes("growth")) return "/images/careers/marketing.svg";
  if (key.includes("product")) return "/images/careers/product.svg";
  if (key.includes("commerce") || key.includes("business") || key.includes("management") || key.includes("bba")) return "/images/careers/business.jpg";
  if (key.includes("science") || key.includes("pcm")) return "/images/careers/science.jpg";
  if (key.includes("arts") || key.includes("humanit")) return "/images/careers/arts.jpg";
  if (key.includes("diploma") || key.includes("iti") || key.includes("vocational") || key.includes("engineer")) return "/images/careers/engineering.jpg";

  return FALLBACK_CAREER_IMAGE;
}

/**
 * onError handler for <img> tags so broken images gracefully show the fallback.
 */
export function handleCareerImageError(e) {
  if (e?.currentTarget && !e.currentTarget.dataset.fallbackApplied) {
    e.currentTarget.dataset.fallbackApplied = "true";
    e.currentTarget.src = FALLBACK_CAREER_IMAGE;
  }
}
