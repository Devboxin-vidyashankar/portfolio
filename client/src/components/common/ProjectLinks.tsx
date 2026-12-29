import { Link } from "react-router-dom";
import { projectBySlug } from "@/data/projects";

export function ProjectLinks({ slugs }: { slugs: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1">
      {slugs.map((s) => {
        const p = projectBySlug(s);
        return p && <li key={s}><Link to={`/work/${s}`} className="inline-flex min-h-9 items-center font-medium text-ink underline decoration-accent/50 decoration-2 underline-offset-4 hover:text-accent hover:decoration-accent">{p.title}</Link></li>;
      })}
    </ul>
  );
}
