import { GithubIcon, LinkedinIcon } from "@/components/common/BrandIcons";
import { Monogram } from "@/components/common/Monogram";
import { site } from "@/data/site";

export const Footer = () => (
  <footer className="gutter relative soft-pad border-t border-line py-8">
    <div className="frame flex flex-wrap items-center justify-between gap-6 text-dim">
      <div className="flex items-center gap-4"><Monogram className="h-6 text-ink" /><p>© {new Date().getFullYear()} {site.name}, {site.location}</p></div>
      <SocialLinks />
    </div>
  </footer>
);

export function SocialLinks() {
  const links = [["GitHub", site.social.github, GithubIcon], ["LinkedIn", site.social.linkedin, LinkedinIcon]] as const;
  return (
    <ul className="flex gap-6">
      {links.map(([name, url, Icon]) => url && (
        <li key={name}><a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2.5 text-soft transition-colors hover:text-ink"><Icon className="size-5" />{name}</a></li>
      ))}
    </ul>
  );
}
