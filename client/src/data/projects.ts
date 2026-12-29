import type { Project, ProjectGroup } from "@/types";

/**
 * EDIT ME. One object per project: the index, showcase, case study pages, sitemap and
 * structured data are all generated from this list.
 * liveUrl, githubUrl and thumbnail stay null until you have a real one to publish.
 */
export const projects: Project[] = [
  {
    slug: "hisaab",
    title: "HISAAB",
    category: "Accounting Software / AI Forecasting",
    groups: ["ai", "business"],
    summary: "Tally data in a read-only workspace, with dashboards and forecasts for several companies at once.",
    overview:
      "A professional accounting intelligence platform that presents Tally data in a read-only environment. A connector on the accounting machine streams data out, the backend keeps each company's books separate, and a Python service forecasts from the synchronised history.",
    stack: ["React", "Vite", "Node.js", "Express", "MySQL", "Prisma", "Python", "FastAPI", "Statsmodels", "Scikit-learn", "LLM Integration"],
    role: "Full stack developer",
    features: ["Tally data integration", "Financial dashboards", "Multi-company data support", "Sales, expense and cash-flow forecasting", "What-if scenarios", "Assistant for questions about the books"],
    challenges: [
      { problem: "Tally runs on an office computer that should never be exposed to the internet.", solution: "A connector dials out over a secure WebSocket, so no inbound port is opened. It can only build allow-listed export requests." },
      { problem: "Large voucher histories are slow to read, and a sync can stop part-way.", solution: "Synchronisation runs as tracked jobs with checkpoints, error records and reconciliation, so a run can be checked and resumed." },
      { problem: "A language model can state a wrong figure with confidence.", solution: "Statistical models produce every number. The LLM only explains them, and any explanation containing an unknown number is discarded." },
    ],
    architecture: [
      { name: "Accounting machine", nodes: ["TallyPrime", "Connector service"] },
      { name: "Client", nodes: ["React dashboard"] },
      { name: "API", nodes: ["Express", "WebSocket hub", "Access control"] },
      { name: "Data", nodes: ["MySQL", "Prisma"] },
      { name: "Intelligence", nodes: ["FastAPI", "Statsmodels", "Scikit-learn", "LLM"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "saathgrow",
    title: "SAATHGROW",
    category: "SaaS / Web & Mobile Application",
    groups: ["commerce", "mobile", "business"],
    summary: "A web platform and a Flutter app on one API, covering orders, dealers, wallets and commissions.",
    overview:
      "A web application with a companion Flutter mobile app. The admin panel, public website and mobile app all work against the same REST API, so an order placed on a phone and a commission reviewed in the office are the same record.",
    stack: ["React", "Next.js", "Flutter", "Node.js", "Express", "MySQL", "Prisma", "REST APIs", "Razorpay", "MSG91"],
    role: "Full stack developer",
    features: ["Admin panel and public website", "Flutter mobile app", "Product, cart and order flows", "Dealer applications", "Wallet and commission tracking", "SMS verification and push notifications"],
    challenges: [
      { problem: "Three clients need the same rules without three copies of them.", solution: "Pricing, wallet and commission logic lives in backend services, and every client uses the same versioned REST API." },
      { problem: "Wallet balances must be explainable after the fact.", solution: "Balance changes are written as transactions and ledger entries with an audit log, not just as an updated total." },
    ],
    architecture: [
      { name: "Clients", nodes: ["React admin", "Next.js site", "Flutter app"] },
      { name: "API", nodes: ["Express", "Auth and OTP"] },
      { name: "Domain", nodes: ["Orders", "Wallet", "Commissions"] },
      { name: "Data", nodes: ["MySQL", "Prisma"] },
      { name: "Services", nodes: ["Razorpay", "MSG91", "Firebase messaging"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "garage-master",
    title: "GARAGE MASTER",
    category: "Business Management Software",
    groups: ["business"],
    summary: "Runs a garage from job card to invoice, with stock, branches, staff and accounts.",
    overview:
      "Management software for vehicle garages. A visit starts as a job card, draws parts from branch inventory, and ends as an invoice with tax applied. Managers see stock, staff, purchases and reports in the same place.",
    stack: ["React", "Node.js", "Express", "MySQL", "Sequelize", "Docker", "Puppeteer", "AWS S3"],
    role: "Full stack developer",
    features: ["Job cards with photo uploads", "Customer and vehicle records", "Billing and invoice PDFs", "Inventory, purchase orders and stock transfers", "Branches, staff and roles", "Insurance and expense records", "Reports"],
    challenges: [
      { problem: "Parts move between suppliers, branches and job cards, and the count has to agree everywhere.", solution: "Stock changes go through one service that records each movement as a transaction." },
      { problem: "Invoices must look the same on every machine and printer.", solution: "They are rendered on the server from HTML templates to PDF, not in the visitor's browser." },
    ],
    architecture: [
      { name: "Client", nodes: ["React"] },
      { name: "API", nodes: ["Express", "JWT and roles"] },
      { name: "Domain", nodes: ["Job cards", "Stock", "Invoicing"] },
      { name: "Data", nodes: ["MySQL", "Sequelize"] },
      { name: "Services", nodes: ["Puppeteer PDF", "S3 storage"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "news-portal",
    title: "NEWS PORTAL",
    category: "News & Content Platform",
    groups: ["content", "mobile"],
    summary: "An editorial backend and a fast public site, joined by a shared cache that clears on publish.",
    overview:
      "A news platform with an editorial admin panel, a FastAPI backend and a Next.js public website. Readers are served from cache; editors see their changes go live because publishing clears exactly the entries that changed.",
    stack: ["Next.js", "FastAPI", "Redis", "React", "Python", "MySQL", "Flutter", "Docker"],
    role: "Full stack developer",
    features: ["Editorial panel with roles and scheduled publishing", "Server-rendered public site", "Redis caching with per-content lifetimes", "WordPress publishing", "Homepage builder and widgets", "Advertisement slots and newsletter", "Flutter reader app"],
    challenges: [
      { problem: "Caching makes pages fast, but breaking news cannot wait for a timer.", solution: "Publishing triggers revalidation, which clears the framework cache and the matching Redis keys together." },
      { problem: "Two applications share one Redis instance.", solution: "Each uses its own key prefix and lifetimes, so clearing one never affects the other." },
    ],
    architecture: [
      { name: "Edge", nodes: ["Cloudflare"] },
      { name: "Clients", nodes: ["Next.js site", "React admin", "Flutter app"] },
      { name: "Cache", nodes: ["Redis", "Revalidation"] },
      { name: "API", nodes: ["FastAPI", "Scheduler"] },
      { name: "Data", nodes: ["MySQL", "WordPress sync"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "sidi-erp",
    title: "SIDI ERP",
    category: "Enterprise Resource Planning",
    groups: ["business", "mobile"],
    summary: "An institute's admissions, batches, exams, fees and documents in one system.",
    overview:
      "An ERP for an education institute. It covers the student record from enrolment to certificate, including batches, exams, fees, no-dues clearance and admit cards, with separate views for administrators, teachers, students and parents.",
    stack: ["React", "TypeScript", "Node.js", "Express", "MySQL", "Prisma", "Flutter", "Razorpay", "API Integration"],
    role: "Full stack developer",
    features: ["Admin management", "Exam and batch management", "Automated admit card generation", "No Dues integration", "Student notifications", "Downloads from the dashboard", "Fee plans, invoices and receipts"],
    challenges: [
      { problem: "An admit card should only be issued to a student who is cleared to sit the exam.", solution: "Generation checks exam setup, permission and no-dues status first, then produces the document from one template." },
      { problem: "Payment providers can deliver the same event more than once.", solution: "Incoming webhooks are stored as receipts, which lets the system recognise and skip repeats." },
      { problem: "Many roles, institutes and branches share one application.", solution: "Roles, permissions and route rules are stored as data and enforced by the API." },
    ],
    architecture: [
      { name: "Clients", nodes: ["React portal", "Flutter app"] },
      { name: "API", nodes: ["Express", "Roles and permissions", "Realtime"] },
      { name: "Domain", nodes: ["Exams", "Fees", "Documents", "Attendance"] },
      { name: "Data", nodes: ["MySQL", "Prisma"] },
      { name: "Services", nodes: ["Razorpay", "Email", "Push"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "bcci-toss-line",
    title: "BCCI TOSS LINE",
    category: "Cricket Technology Platform",
    groups: ["mobile", "content"],
    summary: "Match data from several cricket feeds, delivered to free and paid users on mobile.",
    overview:
      "A cricket platform that collects fixtures and match information from external data providers, reconciles them, and serves them to a mobile app with free and paid access. Administrators review data, manage plans and handle support.",
    stack: ["React", "Next.js", "Flutter", "Node.js", "Express", "MySQL", "Prisma", "Razorpay", "API Integration"],
    role: "Full stack developer",
    features: ["Cricket match data integration", "Match information", "Prediction-related functionality", "Free and paid user experiences", "Admin management", "Play Store deployment workflow"],
    challenges: [
      { problem: "Each data provider names teams and matches differently, and any of them can fail.", solution: "Providers sit behind one adapter interface, with reference tables that map their records and a review queue for unclear fixtures." },
      { problem: "Paid access has to be right the moment a payment lands.", solution: "Plans grant entitlements, and access is decided on the server from recorded payment events." },
    ],
    architecture: [
      { name: "Clients", nodes: ["Flutter app", "React admin", "Next.js landing"] },
      { name: "API", nodes: ["Express", "Entitlements"] },
      { name: "Sync", nodes: ["Provider adapters", "Scheduler", "Review queue"] },
      { name: "Data", nodes: ["MySQL", "Prisma"] },
      { name: "Services", nodes: ["Razorpay", "OTP", "Push"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "ai-forms-analyst",
    title: "AI FORMS ANALYST",
    category: "AI-Powered Business Intelligence",
    groups: ["ai", "business"],
    summary: "Reads submitted forms, applies configurable rules and turns the result into client reports.",
    overview:
      "A business intelligence tool that analyses form submissions with AI. Administrators define rules in a Rule Master, and the results feed client reports and an analytics dashboard.",
    stack: ["React", "Node.js", "AI Integration"],
    role: "Full stack developer",
    features: ["AI-powered form analysis", "Reporting", "Rule Master", "Admin configuration", "Client reports", "Analytics dashboard"],
    challenges: [],
    architecture: [
      { name: "Client", nodes: ["React dashboard"] },
      { name: "API", nodes: ["Node.js", "Rule Master"] },
      { name: "Intelligence", nodes: ["AI analysis"] },
      { name: "Output", nodes: ["Client reports", "Analytics"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "ad-campaigner",
    title: "AD CAMPAIGNER",
    category: "Marketing / SaaS",
    groups: ["business"],
    summary: "Campaigns, ad sets and ads organised in one workspace, on desktop and phone.",
    overview:
      "A campaign management workspace for marketing teams. Campaigns contain ad sets, ad sets contain ads, and each level can be edited, previewed and reviewed without leaving the dashboard.",
    stack: ["React", "TypeScript", "Node.js", "Express", "MongoDB", "Shadcn UI"],
    role: "Full stack developer",
    features: ["Campaign, ad set and ad editors", "Ad previews for mobile", "Media uploads", "Admin dashboard", "Social profile records", "Role-protected access"],
    challenges: [
      { problem: "Campaign tables are wide, and people check them on phones.", solution: "Mobile has its own campaign view with the key figures first, not a squeezed table." },
    ],
    architecture: [
      { name: "Client", nodes: ["React", "Mobile views"] },
      { name: "API", nodes: ["Express", "Auth", "Rate limiting"] },
      { name: "Domain", nodes: ["Campaigns", "Ad sets", "Ads"] },
      { name: "Data", nodes: ["MongoDB", "Media uploads"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "survey-app",
    title: "SURVEY APP",
    category: "Survey Management",
    groups: ["business"],
    summary: "Field agents photograph and locate banner sites. Admins review them on a map.",
    overview:
      "A survey tool for recording banner locations. Field agents capture a photo with GPS position and notes; administrators filter submissions, see them on a map and move each one through approval and installation.",
    stack: ["MongoDB", "Express", "React", "Node.js", "Leaflet"],
    role: "Full stack developer",
    features: ["Camera and file capture", "Automatic GPS position", "Map of all locations", "Status filters", "Approval and installation updates", "Agent and admin roles"],
    challenges: [
      { problem: "Agents work outdoors on phones and cannot type addresses.", solution: "The capture screen reads the position from the device, so a record needs a photo and a short note." },
    ],
    architecture: [
      { name: "Client", nodes: ["React", "Leaflet map"] },
      { name: "API", nodes: ["Express", "JWT auth"] },
      { name: "Processing", nodes: ["Image uploads"] },
      { name: "Data", nodes: ["MongoDB"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "pump-partner",
    title: "PUMP-PARTNER",
    category: "Business Application",
    groups: ["business", "commerce"],
    summary: "Dealers, affiliates, orders and payouts managed from one admin panel.",
    overview:
      "A partner management application. Dealers and affiliates have their own records, orders are tracked against them, and payouts, offers and tutorials are managed by administrators.",
    stack: ["React", "Node.js", "Express", "PostgreSQL", "Sequelize", "Docker"],
    role: "Full stack developer",
    features: ["Dealer and affiliate management", "Products, categories and offers", "Orders and payment details", "Wallet and payouts", "Spreadsheet exports", "Activity records"],
    challenges: [
      { problem: "Web and API deploy as separate services from one repository.", solution: "Each has its own image and build context, with the deployment settings documented beside the code." },
    ],
    architecture: [
      { name: "Client", nodes: ["React admin", "Nginx"] },
      { name: "API", nodes: ["Express", "JWT auth"] },
      { name: "Domain", nodes: ["Dealers", "Affiliates", "Payouts"] },
      { name: "Data", nodes: ["PostgreSQL", "Sequelize"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "heyglow",
    title: "HEYGLOW",
    category: "Shopify E-commerce",
    groups: ["commerce"],
    summary: "A Shopify store extended from the wishlist through to the thank-you page.",
    overview:
      "Custom development for a beauty store on Shopify. Theme sections add the features shoppers expect while browsing, and checkout extensions carry the same experience past the point where theme code can run.",
    stack: ["Shopify", "Liquid", "JavaScript", "Preact", "Shopify Functions", "Python"],
    role: "Shopify developer",
    features: ["Wishlist", "Order tracking", "Offers", "Product recommendations", "Shipping notifications", "Shopping experience enhancements", "Custom thank-you page"],
    challenges: [
      { problem: "Theme code cannot run inside Shopify's checkout.", solution: "The offers note, phone requirement and thank-you page were rebuilt as checkout UI extensions within the platform's limits." },
      { problem: "Catalogue changes by hand are slow and easy to get wrong.", solution: "Scripts handle repeated work such as collections, variants, menus and product images." },
    ],
    architecture: [
      { name: "Storefront", nodes: ["Liquid theme", "Wishlist", "Track order"] },
      { name: "Cart", nodes: ["Offers", "Recommendations"] },
      { name: "Checkout", nodes: ["UI extensions", "Functions"] },
      { name: "Platform", nodes: ["Shopify Admin API", "Automation scripts"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "fb-cafe",
    title: "FB CAFE",
    category: "Mobile Application",
    groups: ["mobile"],
    summary: "Sign-in, rebranding and release work for a cafe's mobile app.",
    overview:
      "A mobile application built around Firebase. The work covers authentication with Google and phone numbers, along with rebranding the app and preparing it for release.",
    stack: ["Firebase", "Google Sign-In", "Phone OTP"],
    role: "Application developer",
    features: ["Firebase integration", "Authentication", "Google Sign-In", "Phone OTP", "Application rebranding and deployment"],
    challenges: [],
    architecture: [
      { name: "Client", nodes: ["Mobile app"] },
      { name: "Identity", nodes: ["Google Sign-In", "Phone OTP"] },
      { name: "Platform", nodes: ["Firebase"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
  {
    slug: "toss-app",
    title: "TOSS APP",
    category: "Mobile Application",
    groups: ["mobile"],
    summary: "A cricket toss companion app. Full write-up to follow.",
    overview: "A mobile application in the same space as BCCI Toss Line. A fuller description will be added here.",
    stack: ["Mobile App", "API Integration"],
    role: "Application developer",
    features: ["Toss information"],
    challenges: [],
    architecture: [
      { name: "Client", nodes: ["Mobile app"] },
      { name: "API", nodes: ["Match data"] },
    ],
    thumbnail: null, liveUrl: null, githubUrl: null,
  },
];

export const projectGroups: { id: ProjectGroup | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI" },
  { id: "business", label: "Business software" },
  { id: "commerce", label: "Commerce" },
  { id: "content", label: "Content" },
  { id: "mobile", label: "Mobile" },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
