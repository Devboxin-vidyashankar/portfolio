import type { ComponentType } from "react";
import type { SceneName } from "../store";
import type { Camera } from "../runtime";
import { aboutView, Assembly, Closed, closedView, Exploded, HeroCore, heroView, processView } from "./Core";
import { projectScenes } from "./projects";
import { techScenes } from "./tech";
import { Lab, labView } from "./Lab";
import { Agents, agentsView } from "./Agents";

// Every scene declares its own props. The page passes them as plain data.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface Definition { C: ComponentType<any>; view: Camera | ((props: any) => Camera) }

const scenes: Record<string, Definition> = {
  hero: { C: HeroCore, view: heroView },
  about: { C: Exploded, view: aboutView },
  process: { C: Assembly, view: processView },
  ...techScenes,
  ...projectScenes,
  architecture: { C: Lab, view: labView },
  agents: { C: Agents, view: agentsView },
  contact: { C: Closed, view: closedView },
};
export const resolveScene = (name: SceneName): Definition => scenes[name] ?? scenes.contact;
