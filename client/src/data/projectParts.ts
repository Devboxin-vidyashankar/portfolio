/** Named parts of each project's 3D model: [id, label, index into the project's `architecture`]. Every label comes from the project's own description. */
export const projectParts: Record<string, [string, string, number][]> = {
  hisaab: [["tally", "TallyPrime machine", 0], ["connector", "Read-only connector", 0], ["companies", "Company ledgers", 3], ["dashboard", "Dashboards", 1], ["db", "MySQL", 3], ["api", "Express API", 2], ["forecast", "Forecasting", 4]],
  saathgrow: [["admin", "React admin", 0], ["site", "Next.js site", 0], ["app", "Flutter app", 0], ["api", "Shared REST API", 1], ["wallet", "Wallet and commissions", 2], ["orders", "Orders", 2], ["db", "MySQL", 3]],
  "garage-master": [["vehicle", "Vehicle in service", 2], ["job", "Job card", 2], ["stock", "Parts inventory", 2], ["dashboard", "Workspace", 0], ["db", "MySQL", 3], ["invoice", "Invoice PDF", 4]],
  "news-portal": [["editor", "Editorial panel", 1], ["api", "FastAPI", 3], ["press", "Publishing", 3], ["cache", "Redis cache", 2], ["edge", "Cloudflare", 0], ["site", "Public site", 1], ["app", "Reader app", 1]],
  "sidi-erp": [["portal", "Admin portal", 0], ["students", "Student records", 3], ["exam", "Exam set up", 2], ["permission", "Permission", 1], ["dues", "No dues", 2], ["admit", "Admit cards", 2], ["notify", "Notifications", 4]],
  "bcci-toss-line": [["feeds", "Match data feeds", 2], ["adapter", "Provider adapters", 2], ["match", "Match information", 3], ["review", "Review queue", 2], ["app", "Flutter app", 0], ["db", "MySQL", 3]],
  "ai-forms-analyst": [["forms", "Submitted forms", 0], ["ai", "AI analysis", 2], ["rules", "Rule Master", 1], ["report", "Client reports", 3], ["dashboard", "Analytics", 3]],
  "ad-campaigner": [["campaigns", "Campaigns", 2], ["sets", "Ad sets", 2], ["ads", "Ads", 2], ["dashboard", "Dashboard", 0], ["preview", "Mobile preview", 0], ["db", "MongoDB", 3]],
  "survey-app": [["map", "Location map", 0], ["capture", "Photo and GPS capture", 0], ["banner", "Banner site", 2], ["admin", "Admin review", 1], ["db", "MongoDB", 3]],
  "pump-partner": [["dealers", "Dealers", 2], ["admin", "Admin panel", 0], ["api", "Express API", 1], ["payouts", "Payouts", 2], ["orders", "Orders", 2], ["db", "PostgreSQL", 3]],
  heyglow: [["product", "Product", 0], ["wishlist", "Wishlist", 0], ["cart", "Cart and offers", 1], ["recommend", "Recommendations", 1], ["store", "Storefront", 0], ["checkout", "Checkout extensions", 2], ["tracking", "Order tracking", 0]],
  "fb-cafe": [["app", "Mobile app", 0], ["cafe", "The cafe", 0], ["google", "Google Sign-In", 1], ["otp", "Phone OTP", 1], ["firebase", "Firebase", 2]],
  "toss-app": [["app", "Mobile app", 0], ["coin", "The toss", 0], ["data", "Match data", 1]],
};
