import { projectParts } from "./projectParts";
import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { projects } from "./projects";
import { skillCategories } from "./skills";
import { architectureLayers, architectureLinks } from "./architecture";
import { experience } from "./experience";
import { agentParts, aiImplemented, agentRuns, agents, flowStages } from "./ai";
import { site } from "./site";

const slugs = new Set(projects.map((p) => p.slug));
const pub = (p: string) => resolve(__dirname, "../../public", `.${p}`);

describe("content integrity", () => {
  it("has unique, URL-safe project slugs", () => {
    expect(slugs.size).toBe(projects.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9-]+$/);
  });
  it("only references projects that exist", () => {
    const refs = [
      ...skillCategories.flatMap((c) => c.skills.flatMap((s) => s.projects ?? [])),
      ...architectureLayers.flatMap((l) => l.nodes.flatMap((n) => n.projects)),
      ...experience.flatMap((e) => e.projects),
      aiImplemented.project,
    ];
    for (const r of refs) expect(slugs, r).toContain(r);
  });
  it("never links an exploring skill to a project", () => {
    for (const s of skillCategories.flatMap((c) => c.skills)) if (s.tier === "exploring") expect(s.projects ?? [], s.id).toEqual([]);
    for (const n of architectureLayers.flatMap((l) => l.nodes)) if (n.tier === "exploring") expect(n.projects, n.id).toEqual([]);
  });
  it("connects only known architecture nodes, and every node is connected", () => {
    const ids = new Set(architectureLayers.flatMap((l) => l.nodes.map((n) => n.id)));
    const linked = new Set(architectureLinks.flat());
    for (const id of linked) expect(ids).toContain(id);
    expect([...ids].filter((i) => !linked.has(i))).toEqual([]);
  });
  it("logs one line per workflow stage", () => {
    for (const r of agentRuns) {
      expect(r.log.length).toBe(flowStages.length);
      for (const i of r.route) expect(agents[i]).toBeDefined();
    }
  });
  it("describes every part of the agent system", () => {
    const ids = agentParts.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (let i = 0; i < agents.length; i++) for (const k of ["a", "t"]) expect(ids).toContain(`${k}${i}`);
    for (const p of agentParts) expect(flowStages[p.step], p.id).toBeDefined();
  });
  it("names the parts of every project model, each in a real layer", () => {
    expect(Object.keys(projectParts).sort()).toEqual(projects.map((p) => p.slug).sort());
    for (const p of projects) for (const [id, , layer] of projectParts[p.slug]) expect(p.architecture[layer], `${p.slug}/${id}`).toBeDefined();
  });
  it("points at files that exist", () => {
    expect(existsSync(pub(site.portrait.src))).toBe(true);
    if (site.resume.available) expect(existsSync(pub(site.resume.path))).toBe(true);
    for (const p of projects) if (p.thumbnail) expect(existsSync(pub(p.thumbnail)), p.slug).toBe(true);
  });
});
