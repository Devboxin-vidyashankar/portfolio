import { chunks } from "../generated/knowledge.js";

/** About 2,000 tokens of detail. With the summary and instructions a request stays well inside Groq's per-minute limit. */
const BUDGET = 8000;
const STOP = new Set("the and for you his him her what which who how does did can are was with about tell me any this that have has from use used kya hai hain karte karta".split(" "));
const words = (s: string) => [...new Set(s.toLowerCase().split(/[^\p{L}\p{M}\p{N}.+-]+/u).map((w) => w.replace(/^[.-]+|[.-]+$/g, "")).filter((w) => w.length > 1 && !STOP.has(w)))];

/** The chunks that best match the latest question. The one before it counts for less, so follow-ups keep their subject. */
export function retrieve(latest: string, previous = ""): string {
  const query = [...words(latest).map((w) => [w, 3] as const), ...words(previous).map((w) => [w, 1] as const)];
  const ranked = chunks
    .map((c) => {
      const text = c.text.toLowerCase();
      return { c, score: query.reduce((n, [w, weight]) => n + weight * ((c.keys.includes(w) ? 4 : 0) + (w.length > 2 && text.includes(w) ? 1 : 0)), 0) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  const picked: string[] = [];
  let size = 0;
  for (const { c } of ranked) {
    if (size + c.text.length > BUDGET) continue;
    picked.push(c.text);
    size += c.text.length;
  }
  return picked.join("\n\n");
}
