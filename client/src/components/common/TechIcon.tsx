import {
  siAnthropic, siCloudflare, siCss, siDocker, siExpress, siFastapi, siFirebase, siGoogle, siFlutter, siGit, siGithub, siHtml5, siJavascript,
  siJsonwebtokens, siLangchain, siLanggraph, siLinux, siMongodb, siMysql, siNextdotjs, siNginx, siNodedotjs, siPostgresql, siPrisma, siPuppeteer,
  siPython, siRazorpay, siReact, siRedis, siScikitlearn, siSequelize, siShadcnui, siShopify, siTailwindcss, siTypescript, siVite,
} from "simple-icons";
import {
  Activity, Bot, Boxes, BrainCircuit, Building2, ChartSpline, Container, Cpu, Database, FileSearch, Gauge, KeyRound, LibraryBig, MessageSquareText,
  MonitorSmartphone, Network, Plug, Rocket, Route, ScanSearch, ShieldCheck, Sigma, SlidersHorizontal, Smartphone, Sparkles, SquareTerminal, TextCursorInput, Webhook, Workflow, Zap,
  type LucideIcon,
} from "lucide-react";

const brand: Record<string, { path: string }> = {
  react: siReact, nextjs: siNextdotjs, typescript: siTypescript, javascript: siJavascript, flutter: siFlutter, tailwind: siTailwindcss, vite: siVite, shadcn: siShadcnui,
  html: siHtml5, css: siCss, node: siNodedotjs, express: siExpress, python: siPython, fastapi: siFastapi, jwt: siJsonwebtokens, mysql: siMysql, postgresql: siPostgresql,
  mongodb: siMongodb, redis: siRedis, prisma: siPrisma, sequelize: siSequelize, sklearn: siScikitlearn, anthropic: siAnthropic, langgraph: siLanggraph, langchain: siLangchain,
  docker: siDocker, nginx: siNginx, cloudflare: siCloudflare, git: siGit, github: siGithub, linux: siLinux, razorpay: siRazorpay, firebase: siFirebase, google: siGoogle, shopify: siShopify, puppeteer: siPuppeteer,
};
const generic: Record<string, LucideIcon> = {
  responsive: MonitorSmartphone, rest: Route, integration: Plug, rbac: ShieldCheck, webhooks: Webhook, dbdesign: Database, query: Gauge, tenancy: Building2,
  ai: Sparkles, ml: BrainCircuit, forecasting: ChartSpline, statsmodels: Sigma, llm: MessageSquareText, groq: Zap, prompt: TextCursorInput, llamaindex: LibraryBig,
  agents: Bot, multiagent: Network, rag: FileSearch, compose: Container, dokploy: Rocket, env: SlidersHorizontal, deploy: Rocket, cicd: Workflow, wsl: SquareTerminal,
  monitoring: Activity, msg91: Smartphone, otp: KeyRound, external: Plug, auth: KeyRound, gateway: Boxes, logic: Cpu,
};

/** Outline of a brand logo on a 24 x 24 grid, or undefined for generic topics. */
export const brandPath = (id: string): string | undefined => brand[id]?.path;

export function TechIcon({ id, className }: { id: string; className?: string }) {
  if (brand[id]) return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d={brand[id].path} /></svg>;
  const Icon = generic[id] ?? ScanSearch;
  return <Icon className={className} aria-hidden strokeWidth={1.75} />;
}
