import type { Repo } from "@/types";

/** Shown when the live GitHub endpoint is off or unreachable. Public repositories only. */
export const staticRepos: Repo[] = [
  { name: "dms", description: null, language: "TypeScript", url: "https://github.com/Vidyashankar5077/dms" },
  { name: "nexachain", description: null, language: "TypeScript", url: "https://github.com/Vidyashankar5077/nexachain" },
  { name: "social-feed-project", description: null, language: "TypeScript", url: "https://github.com/Vidyashankar5077/social-feed-project" },
];

/** Your own one-line descriptions, used when GitHub has none. Key is the repository name. */
export const repoNotes: Record<string, string> = {};
