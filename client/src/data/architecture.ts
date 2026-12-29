import type { ArchitectureLayer } from "@/types";

/** Top to bottom, in the order a request travels. */
export const architectureLayers: ArchitectureLayer[] = [
  { id: "client", name: "Client applications", summary: "What people see and touch, in the browser and on the phone.", nodes: [
    { id: "react", name: "React", tier: "applied", purpose: "Interactive dashboards and admin panels.", how: "Components render state. Hooks hold the logic, and a query cache keeps server data fresh.", where: "Admin panels and internal tools, where people work all day.", projects: ["hisaab", "sidi-erp", "garage-master"] },
    { id: "nextjs", name: "Next.js", tier: "applied", purpose: "Public pages that load fast and can be found in search.", how: "Pages render on the server, are cached, and are revalidated when the content changes.", where: "News and marketing sites.", projects: ["news-portal", "saathgrow", "bcci-toss-line"] },
    { id: "flutter", name: "Flutter", tier: "applied", purpose: "One codebase for mobile apps.", how: "Widgets draw the interface, and a network layer talks to the same API as the web client.", where: "Companion apps for web platforms.", projects: ["saathgrow", "sidi-erp", "news-portal"] },
  ]},
  { id: "gateway", name: "API gateway", summary: "One way in. Every request is checked here before any business rule runs.", nodes: [
    { id: "requests", name: "Request handling", tier: "applied", purpose: "Receiving requests and rejecting bad ones early.", how: "Security headers, rate limits and validation run first, in front of the application. In projects Nginx and Express middleware do this. A dedicated gateway product is something I have studied.", where: "Every public API.", projects: ["hisaab", "sidi-erp", "ad-campaigner"] },
    { id: "auth", name: "Authentication", tier: "applied", purpose: "Knowing who is asking.", how: "Signed tokens identify the user, with refresh and revocation where the product needs it.", where: "Password, OTP and social sign-in.", projects: ["sidi-erp", "hisaab", "bcci-toss-line"] },
    { id: "authorization", name: "Authorization", tier: "applied", purpose: "Deciding what a known user may do.", how: "Roles and permissions are stored as data, looked up per request and enforced on the server.", where: "Products with several roles, companies or branches.", projects: ["sidi-erp", "hisaab", "garage-master"] },
    { id: "routing", name: "API routing", tier: "applied", purpose: "One contract for every client.", how: "Versioned resources over HTTP, with input validated before it reaches any business rule.", where: "Every product with more than one client.", projects: ["saathgrow", "sidi-erp", "survey-app"] },
  ]},
  { id: "services", name: "Application services", summary: "The rules of the business, kept apart from HTTP and SQL.", nodes: [
    { id: "express", name: "Express.js", tier: "applied", purpose: "Routing and middleware for Node.js services.", how: "Requests pass through security, authentication and validation, then reach a thin controller.", where: "Most of my backends.", projects: ["hisaab", "garage-master", "pump-partner"] },
    { id: "node", name: "Node.js", tier: "applied", purpose: "Application services and realtime connections.", how: "An event loop handles many waiting connections, which suits APIs and WebSockets.", where: "Core APIs, sync jobs and live updates.", projects: ["hisaab", "sidi-erp", "bcci-toss-line"] },
    { id: "logic", name: "Business logic", tier: "applied", purpose: "The rules the business actually runs on.", how: "Kept in services, away from HTTP and SQL, so each rule can be tested alone.", where: "Commissions, stock, admit cards, entitlements.", projects: ["saathgrow", "garage-master", "sidi-erp"] },
    { id: "python", name: "Python", tier: "applied", purpose: "Data processing and modelling.", how: "Libraries such as pandas and statsmodels do the numerical work.", where: "Forecasting and content services.", projects: ["hisaab", "news-portal"] },
    { id: "fastapi", name: "FastAPI", tier: "applied", purpose: "Typed HTTP services in Python.", how: "Type hints define the request, the validation and the documentation together.", where: "The forecasting service and the news backend.", projects: ["hisaab", "news-portal"] },
  ]},
  { id: "data", name: "Data services", summary: "Records that must be right, and copies that must be fast.", nodes: [
    { id: "mysql", name: "MySQL", tier: "applied", purpose: "The system of record for transactional data.", how: "Tables, foreign keys and transactions keep related records consistent.", where: "Accounting, ERP and commerce data.", projects: ["hisaab", "sidi-erp", "garage-master"] },
    { id: "postgresql", name: "PostgreSQL", tier: "applied", purpose: "Relational storage with rich types.", how: "Accessed through models and relations defined in Sequelize.", where: "Dealers, orders and payouts.", projects: ["pump-partner"] },
    { id: "mongodb", name: "MongoDB", tier: "applied", purpose: "Records whose shape varies.", how: "Documents are stored whole, with schemas enforced in the application.", where: "Survey locations and campaigns.", projects: ["survey-app", "ad-campaigner"] },
    { id: "redis", name: "Redis", tier: "applied", purpose: "Answers that should not be calculated twice.", how: "Responses are held in memory under prefixed keys and cleared when content is published.", where: "In front of a news backend.", projects: ["news-portal"] },
  ]},
  { id: "ai", name: "AI services", summary: "Forecasts and language models, called by the services and never trusted blindly.", nodes: [
    { id: "ml", name: "ML services", tier: "applied", purpose: "Forecasts from historical data.", how: "Several models are backtested, and the one with the lowest error produces the forecast.", where: "Sales, expense and cash-flow forecasting.", projects: ["hisaab"] },
    { id: "llm", name: "LLM APIs", tier: "applied", purpose: "Explaining results and understanding questions.", how: "The model receives facts and returns structured text, which is checked before it is shown.", where: "Forecast explanations and question routing.", projects: ["hisaab", "ai-forms-analyst"] },
    { id: "langgraph", name: "LangGraph", tier: "exploring", purpose: "Agent workflows with explicit state.", how: "Steps are graph nodes, and edges decide what runs next.", where: "Under study. See the conceptual workflow in the next section.", projects: [] },
    { id: "agents", name: "AI Agents", tier: "exploring", purpose: "Work that takes several steps and tools.", how: "A model plans, calls tools and checks the results before answering.", where: "Under study. See the agent system in the next section.", projects: [] },
  ]},
  { id: "infra", name: "Infrastructure", summary: "Where all of it runs, and how a new version gets there.", nodes: [
    { id: "cicd", name: "CI/CD", tier: "exploring", purpose: "Checks and builds without manual steps.", how: "A push runs type checks and tests, then builds and releases.", where: "A practice I am extending across projects.", projects: [] },
    { id: "docker", name: "Docker", tier: "applied", purpose: "The same build everywhere.", how: "Multi-stage images compile the application, then ship only what it needs to run.", where: "Web, API and Python services.", projects: ["hisaab", "news-portal", "pump-partner"] },
    { id: "dokploy", name: "Dokploy", tier: "applied", purpose: "Deployments on my own servers.", how: "Builds images from the repository, then manages domains, certificates and variables.", where: "Production releases.", projects: ["pump-partner", "news-portal", "sidi-erp"] },
    { id: "nginx", name: "Nginx", tier: "applied", purpose: "Static files and reverse proxying.", how: "Serves the built client, falls back to index.html, and forwards API requests.", where: "In front of React builds.", projects: ["pump-partner", "sidi-erp"] },
    { id: "cloudflare", name: "Cloudflare", tier: "applied", purpose: "DNS, TLS and caching at the edge.", how: "Requests reach the nearest edge location before the origin server.", where: "Public websites.", projects: ["news-portal"] },
  ]},
];

/** Direction of the request, or of the data it needs. */
export const architectureLinks: [string, string][] = [
  ["react", "requests"], ["nextjs", "requests"], ["flutter", "requests"],
  ["requests", "auth"], ["auth", "authorization"], ["authorization", "routing"],
  ["routing", "express"], ["routing", "fastapi"], ["express", "node"], ["node", "logic"], ["fastapi", "python"],
  ["logic", "mysql"], ["node", "postgresql"], ["node", "mongodb"], ["fastapi", "redis"],
  ["mysql", "ml"], ["python", "ml"], ["node", "llm"], ["llm", "langgraph"], ["langgraph", "agents"],
  ["ml", "docker"], ["cicd", "docker"], ["docker", "dokploy"], ["dokploy", "nginx"], ["nginx", "cloudflare"],
];
