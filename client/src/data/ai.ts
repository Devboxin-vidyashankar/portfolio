export const aiImplemented = {
  project: "hisaab",
  title: "Forecasting that shows its working",
  body: "In HISAAB, a separate Python service fits several statistical models to a company's monthly history, backtests them on the same folds and keeps the one with the lowest error. The language model never produces a figure. It explains numbers the engine already calculated, and an explanation containing any other number is thrown away.",
  points: [
    { term: "AI forecasting", detail: "Sales, expense and cash flow, with a stated range" },
    { term: "Machine learning", detail: "Smoothing, Holt-Winters, ARIMA and gradient boosting, chosen by backtest" },
    { term: "LLM integration", detail: "Anthropic SDK, optional, with a rule-based fallback" },
    { term: "Python AI service", detail: "Stateless FastAPI service with no database access" },
    { term: "Prompt engineering", detail: "Structured output, checked against the supplied facts" },
  ],
};

export const aiExploring = [
  { term: "AI agents", detail: "Models that plan, call tools and check their own results" },
  { term: "Multi-agent systems", detail: "Orchestration, delegation and aggregation" },
  { term: "LangGraph", detail: "Agent state and branching as an explicit graph" },
  { term: "LangChain", detail: "Composing models, tools and memory" },
  { term: "RAG and LlamaIndex", detail: "Retrieval over private documents" },
];

export interface AgentRun {
  id: string;
  label: string;
  input: string;
  /** Indexes into `agents`. */
  route: number[];
  log: [string, string, string, string, string, string, string];
}

export const agents = [
  { name: "Research agent", tool: "Document search" },
  { name: "Data agent", tool: "SQL query" },
  { name: "Code agent", tool: "Sandboxed runner" },
];

export const flowStages = ["User input", "Orchestrator agent", "Task classifier", "Specialized agents", "Tool execution", "Response aggregator", "Final response"];

export interface AgentPart { id: string; name: string; /** Index into flowStages. */ step: number; purpose: string; input: string; output: string; tools: string; tech: string }
/** The components of the agent system. Ids match the 3D model. */
export const agentParts: AgentPart[] = [
  { id: "s0", name: "User input", step: 0, purpose: "Takes a request in plain language.", input: "A question or a task", output: "A request with its session", tools: "None", tech: "React, REST API" },
  { id: "s1", name: "Orchestrator agent", step: 1, purpose: "Plans the work, keeps the state and decides what happens next.", input: "The request and stored context", output: "A plan with ordered steps", tools: "Context store", tech: "LangGraph, LLM API" },
  { id: "mem", name: "Memory and context", step: 1, purpose: "Holds the conversation, earlier results and retrieved documents.", input: "State after every step", output: "Context for the next step", tools: "Cache, vector index", tech: "Redis, LlamaIndex" },
  { id: "s2", name: "Task classifier", step: 2, purpose: "Splits the plan into tasks and picks an agent for each.", input: "The plan", output: "Typed tasks with a route", tools: "Structured output", tech: "LLM API, Pydantic models" },
  { id: "a0", name: "Research agent", step: 3, purpose: "Finds and reads source material.", input: "A question to look up", output: "Passages with references", tools: "Document search", tech: "RAG, LlamaIndex" },
  { id: "a1", name: "Data agent", step: 3, purpose: "Turns a question into a safe, read-only query.", input: "A question about figures", output: "Rows and the query used", tools: "SQL query", tech: "LangChain, MySQL" },
  { id: "a2", name: "Code agent", step: 3, purpose: "Runs and inspects code to find a cause.", input: "A failing case", output: "Findings and a proposed change", tools: "Sandboxed runner", tech: "Python, Docker" },
  { id: "t0", name: "Document search", step: 4, purpose: "Searches indexed documents.", input: "Search terms", output: "Matching passages", tools: "Index", tech: "LlamaIndex" },
  { id: "t1", name: "SQL query", step: 4, purpose: "Reads from the database with limited rights.", input: "A checked query", output: "Rows", tools: "Read-only connection", tech: "MySQL" },
  { id: "t2", name: "Sandboxed runner", step: 4, purpose: "Executes code away from production.", input: "A command or test", output: "Logs and results", tools: "Isolated container", tech: "Docker" },
  { id: "s5", name: "Response aggregator", step: 5, purpose: "Merges the findings and drops claims without a source.", input: "Results from every agent", output: "One checked set of findings", tools: "Validation rules", tech: "LangGraph, LLM API" },
  { id: "s6", name: "Final response", step: 6, purpose: "Writes the answer with its evidence attached.", input: "Checked findings", output: "An answer with figures and sources", tools: "None", tech: "LLM API, React" },
];

export const agentRuns: AgentRun[] = [
  {
    id: "report",
    label: "Explain a sales dip",
    input: "Why did sales fall last month?",
    route: [0, 1],
    log: [
      "Request received: why did sales fall last month?",
      "Plan: compare months, then look for a cause.",
      "Two tasks: a data lookup and a document lookup.",
      "Data agent and research agent start in parallel.",
      "Query returns monthly totals. Search returns meeting notes.",
      "Findings are merged. Claims without a source are dropped.",
      "Answer returned with its figures and sources attached.",
    ],
  },
  {
    id: "bug",
    label: "Trace a failing test",
    input: "The invoice total test is failing. Find out why.",
    route: [2],
    log: [
      "Request received: find out why the invoice test fails.",
      "Plan: reproduce first, then inspect.",
      "One task: code investigation.",
      "Code agent takes the task alone.",
      "Test runs in a sandbox. A rounding step is out of order.",
      "Cause and proposed change are written up together.",
      "Answer returned. A person approves the change.",
    ],
  },
  {
    id: "brief",
    label: "Prepare a client brief",
    input: "Prepare a brief for tomorrow's client call.",
    route: [0, 1, 2],
    log: [
      "Request received: prepare a client brief.",
      "Plan: gather history, numbers and open issues.",
      "Three independent tasks.",
      "All three agents start in parallel.",
      "Search, query and issue check return separately.",
      "Overlaps are removed and gaps are listed.",
      "One-page brief returned, with unknowns stated.",
    ],
  },
];
