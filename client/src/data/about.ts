export const about = {
  headline: ["Beyond Writing Code.", "Engineering Solutions."] as [string, string],
  statement:
    "I work across the whole life of a product: the first architecture sketch, the database design, the interface people use, the API behind it, and the server it runs on after launch. Most of what I build is business software, where the data has to be right and the system has to stay up.",
  /** One floor of the 3D model each, top to bottom. */
  pillars: [
    { title: "Full Stack Engineering", body: "Interfaces, APIs and the data model behind them, built as one product.", items: ["Frontend engineering", "Backend engineering", "API development"] },
    { title: "AI Engineering", body: "Forecasting and language models used where their answers can be checked.", items: ["Machine learning", "Model integration", "AI agent systems"] },
    { title: "System Architecture", body: "Clear service boundaries, and a plan for when one of them is down.", items: ["SaaS architecture", "Database design", "Problem solving"] },
    { title: "Production Development", body: "Containers, proxies and releases that can be repeated.", items: ["Cloud deployment", "DevOps", "Self-hosted releases"] },
  ],
  principles: [
    {
      title: "Philosophy",
      body: "Software is finished when someone can depend on it. Clear boundaries, honest error states and boring, readable code matter more to me than clever tricks.",
    },
    {
      title: "Engineering approach",
      body: "Model the data first, then the contracts, then the screens. Routes stay thin, business rules live in services, and configuration stays out of the code.",
    },
    {
      title: "Solving problems",
      body: "Reproduce it, measure it, then change one thing at a time. I would rather understand why something failed than patch over the symptom.",
    },
    {
      title: "What I like building",
      body: "Multi-company platforms, integrations with systems that were never designed to be integrated, and AI features whose answers can be checked.",
    },
    {
      title: "Where I am heading",
      body: "Deeper into AI engineering: agent workflows, retrieval and model integration, built with the same discipline as any other production service.",
    },
  ],
};
