export const processSteps = [
  { title: "Understand Requirements", body: "Who uses it, what they do today, and which numbers or records must never be wrong.", output: "Scope, user roles, open questions" },
  { title: "System Architecture", body: "Decide the services, their boundaries, and what happens when one of them is down.", output: "Service map and API contracts" },
  { title: "Database Design", body: "Model the entities, constraints and history before any screen depends on them.", output: "Schema and migrations" },
  { title: "UI/UX Planning", body: "Lay out the main flows for desktop and phone, including empty and error states.", output: "Screen flows and design tokens" },
  { title: "Frontend Development", body: "Build typed components, keep data fetching in services and logic in hooks.", output: "Working interface" },
  { title: "Backend Development", body: "Thin routes, rules in services, queries in one place, permissions on the server.", output: "Tested API" },
  { title: "API Integration", body: "Connect payments, messaging and data providers behind adapters that can be replaced.", output: "Verified integrations" },
  { title: "Testing & Debugging", body: "Test the rules that carry risk, then walk the real flows on real devices.", output: "Passing checks, fixed defects" },
  { title: "Dockerization", body: "Small multi-stage images that take configuration from the environment.", output: "Reproducible builds" },
  { title: "Production Deployment", body: "Reverse proxy, HTTPS, health checks and a written way back if it goes wrong.", output: "A live release" },
  { title: "Monitoring & Optimization", body: "Read the logs, watch the slow paths, and improve what people actually use.", output: "A system that stays healthy" },
];
