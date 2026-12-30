import { Placeholder } from "@/components/common/Placeholder";
import { education } from "@/data/education";
import { site } from "@/data/site";

export function Education() {
  const list = education.filter((e) => site.showPlaceholders || (e.degree && e.institution));
  if (!list.length) return null;
  return (
    <section id="education" aria-labelledby="edu-h" className="gutter pb-[var(--section)]">
      <div className="soft-pad frame grid items-start gap-x-16 gap-y-6 border-t border-ink pt-8 lg:grid-cols-[1fr_1.7fr]">
        <h2 id="edu-h" className="display text-[clamp(2rem,3.6vw,3.4rem)]">Education.</h2>
        <ul className="grid gap-8">
          {list.map((e) => (
            <li key={e.id} className="grid gap-3">
              <h3 className="wide text-2xl">{e.degree ?? <Placeholder>degree</Placeholder>}</h3>
              <div className="flex flex-wrap gap-3 text-soft">
                {e.course ?? <Placeholder>course</Placeholder>}{e.institution ? <span>{e.institution}</span> : <Placeholder>institution</Placeholder>}{e.period ? <span>{e.period}</span> : <Placeholder>years</Placeholder>}
              </div>
              {e.achievements.length > 0 && <ul className="text-soft">{e.achievements.map((a) => <li key={a}>{a}</li>)}</ul>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
