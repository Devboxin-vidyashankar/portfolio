import type { ExperienceEntry } from "@/types";

/**
 * EDIT ME. Fields set to null are shown as clearly marked placeholders.
 * Fill them with verified employment details only. Add one object per role, newest first.
 */
export const experience: ExperienceEntry[] = [
  {
    id: "current",
    company: null,
    designation: null,
    period: null,
    location: "India",
    summary:
      "Full stack work on business software: web dashboards, REST APIs, companion mobile apps and the deployments behind them.",
    responsibilities: [
      "Build features end to end, from database schema to interface",
      "Integrate payment, messaging and third-party data providers",
      "Maintain and extend applications already in use",
    ],
    leadership: [],
    architectureDecisions: [
      "Split forecasting into a stateless Python service, so it never touches the database (HISAAB)",
      "Put cricket data providers behind one adapter interface (BCCI Toss Line)",
      "Shared Redis cache with key prefixes and publish-time invalidation (News Portal)",
    ],
    deployment: [
      "Separate web and API images built with Docker",
      "Nginx for static hosting, SPA fallback and proxying",
      "Self-hosted releases through Dokploy",
    ],
    projects: ["hisaab", "sidi-erp", "news-portal", "saathgrow", "heyglow"],
  },
];
