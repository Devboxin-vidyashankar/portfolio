/**
 * Turns the website's content (client/src/data) into what the chat agent answers from: a short summary that is
 * sent with every question, and detailed chunks of which only the relevant ones are sent (Groq limits tokens per minute).
 * Runs before dev, build, test and typecheck, so the agent never drifts from the site.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { site } from "../../client/src/data/site.ts";
import { about } from "../../client/src/data/about.ts";
import { skillCategories, tierLabel } from "../../client/src/data/skills.ts";
import { projects } from "../../client/src/data/projects.ts";
import { architectureLayers } from "../../client/src/data/architecture.ts";
import { agentParts, agentRuns, aiExploring, aiImplemented, flowStages } from "../../client/src/data/ai.ts";
import { experience } from "../../client/src/data/experience.ts";
import { education } from "../../client/src/data/education.ts";
import { processSteps } from "../../client/src/data/process.ts";
import { repoNotes, staticRepos } from "../../client/src/data/github.ts";

const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
const title = (slug: string) => projects.find((p) => p.slug === slug)?.title ?? slug;
const names = (slugs: string[] = []) => slugs.map(title).join(", ");
const unpublished = "not published on the website";

const profile = list([
    `Name: ${site.name}`,
    `Roles: ${site.roles.join(", ")}`,
    `Based in: ${site.location}`,
    `Headline: ${site.headline}`,
    `Introduction: ${site.intro}`,
    `Availability: ${site.availability.status === "neutral" ? "not stated on the website" : site.availability.label}`,
    `Email: ${site.email ?? unpublished}`,
    `GitHub: ${site.social.github ?? unpublished}`,
    `LinkedIn: ${site.social.linkedin ?? unpublished}`,
    `Resume: ${site.resume.available ? `download at ${site.resume.path}` : "available on request through the contact form"}`,
    "Contact: the contact form at /#contact. The site invites visitors with a product to build, a system to untangle or an AI feature that needs to be dependable.",
  ]);

const summary = [
  "## Profile", profile,
  "## What he does", about.statement, ...about.pillars.map((p) => `- ${p.title}: ${p.items.join(", ")}`),
  "## Skills used in project work", ...skillCategories.map((c) => `- ${c.short}: ${c.skills.filter((s) => s.tier === "applied").map((s) => s.name).join(", ")}`),
  "## Studying only, not professional experience", skillCategories.flatMap((c) => c.skills.filter((s) => s.tier === "exploring").map((s) => s.name)).join(", "),
  "## Projects (page path, then one line)", ...projects.map((p) => `- ${p.title} (/work/${p.slug}): ${p.summary}`),
  "## Page sections", "/#about /#skills /#work /#architecture /#ai /#journey /#process /#github /#education /#contact",
].join("\n");

/** `keys` are the words that pull a chunk in, including Hindi ones, which the English text would never match. */
interface Chunk { keys: string[]; text: string }
const chunk = (keys: string, lines: string[]): Chunk => ({ keys: keys.split(" "), text: lines.filter(Boolean).join("\n") });

const skillKeys: Record<string, string> = {
  frontend: "frontend front-end ui फ्रंटएंड", backend: "backend back-end server api बैकएंड", database: "database data sql db डेटाबेस",
  ai: "ai ml machine learning llm agent rag एआई", devops: "devops deploy deployment hosting server cloud डिप्लॉय",
  integrations: "integration integrations payment gateway otp sms shopify पेमेंट",
};
const projectAliases: Record<string, string> = { hisaab: "हिसाब accounting tally", "sidi-erp": "erp", heyglow: "shopify", "news-portal": "news न्यूज़", "bcci-toss-line": "cricket क्रिकेट", "survey-app": "survey सर्वे", "garage-master": "garage गैराज" };

const chunks: Chunk[] = [
  chunk("philosophy approach principles about himself developer type डेवलपर तरीका", [
    "## About and principles", ...about.pillars.map((p) => `${p.title}: ${p.body}`), ...about.principles.map((p) => `${p.title}: ${p.body}`),
  ]),
  ...skillCategories.map((c) => chunk(`skill skills tech technology स्किल आता ${skillKeys[c.id] ?? ""} ${c.skills.map((s) => s.name.toLowerCase().split(/[ .]/)[0]).join(" ")}`, [
    `## ${c.name}: ${c.summary}`,
    ...c.skills.map((s) => `- ${s.name} [${tierLabel[s.tier]}]: ${s.description}${s.projects?.length ? ` Projects: ${names(s.projects)}.` : ""}`),
  ])),
  ...projects.map((p) => chunk(`project projects work प्रोजेक्ट ${p.title.toLowerCase()} ${p.slug} ${projectAliases[p.slug] ?? ""} ${p.groups.join(" ")}`, [
    `## Project ${p.title} (page /work/${p.slug}), ${p.category}`, p.overview, `Role: ${p.role}`, `Technology: ${p.stack.join(", ")}`,
    `Features: ${p.features.join("; ")}`, `Architecture: ${p.architecture.map((l) => `${l.name} (${l.nodes.join(", ")})`).join("; ")}`,
    ...p.challenges.map((c) => `Problem: ${c.problem} Solution: ${c.solution}`),
    p.liveUrl ? `Live: ${p.liveUrl}` : "", p.githubUrl ? `Source: ${p.githubUrl}` : "",
  ])),
  ...architectureLayers.map((l) => chunk(`architecture design system layer आर्किटेक्चर ${l.nodes.map((n) => n.id).join(" ")}`, [
    `## Architecture layer ${l.name}: ${l.summary}`,
    ...l.nodes.map((n) => `- ${n.name} [${tierLabel[n.tier]}]: ${n.purpose} ${n.how} Used in: ${n.where}`),
  ])),
  chunk("ai agent agents llm ml forecasting rag langgraph langchain एआई एजेंट", [
    `## AI engineering. Implemented in ${title(aiImplemented.project)}: ${aiImplemented.title}`, aiImplemented.body,
    ...aiImplemented.points.map((p) => `- ${p.term}: ${p.detail}`),
    "Studying, NOT claimed as production work:", ...aiExploring.map((p) => `- ${p.term}: ${p.detail}`),
    `The site also shows a scripted conceptual agent workflow, not a live system: ${flowStages.join(" > ")}.`,
    `Its parts: ${agentParts.map((p) => p.name).join(", ")}. Example requests: ${agentRuns.map((r) => r.input).join(" | ")}`,
  ]),
  chunk("experience job company journey career years अनुभव नौकरी कंपनी", experience.flatMap((e) => [
    "## Experience", `Designation: ${e.designation ?? unpublished}. Company: ${e.company ?? unpublished}. Period: ${e.period ?? unpublished}. Location: ${e.location ?? unpublished}.`,
    e.summary, `Responsibilities: ${e.responsibilities.join("; ")}`, e.leadership.length ? `Technical leadership: ${e.leadership.join("; ")}` : "",
    `Architecture decisions: ${e.architectureDecisions.join("; ")}`, `Production deployment: ${e.deployment.join("; ")}`, `Project contributions: ${names(e.projects)}`,
  ])),
  chunk("process build approach steps testing requirements service services hire प्रोसेस सर्विस बनाते काम", [
    "## How he builds software", ...processSteps.map((s, i) => `${i + 1}. ${s.title}: ${s.body} Result: ${s.output}`),
  ]),
  chunk("github code repository repositories open source कोड", [
    "## GitHub. Most work is in private client repositories. Public ones:",
    ...staticRepos.map((r) => `- ${r.name} (${r.language ?? "unknown"}): ${r.description ?? repoNotes[r.name] ?? "no description"} ${r.url}`),
  ]),
  chunk("education degree college study studied पढ़ाई शिक्षा कॉलेज", [
    "## Education", education.filter((e) => e.degree && e.institution).map((e) => [e.degree, e.course, e.institution, e.period, ...e.achievements].filter(Boolean).join(", ")).join("\n") || `Education details are ${unpublished}.`,
  ]),
  chunk("website site portfolio 3d chatbot assistant वेबसाइट", [
    "## About this website", "An interactive 3D portfolio with light and dark themes. A technology campus is drawn in WebGL behind the page and every section and project has its own 3D model. Client: React, Vite, TypeScript, Tailwind CSS, Three.js, GSAP, Framer Motion. Server: Node.js, Express, TypeScript. This chat assistant answers from the website's content.",
  ]),
];

const dir = new URL("../src/generated/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("knowledge.ts", dir), `// Generated by scripts/knowledge.ts. Do not edit.\nexport const summary: string = ${JSON.stringify(summary)};\nexport const chunks: { keys: string[]; text: string }[] = ${JSON.stringify(chunks)};\n`);
console.log(`Chat knowledge: summary ${summary.length} characters, ${chunks.length} chunks.`);
