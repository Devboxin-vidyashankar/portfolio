import { Fragment } from "react";
import { Link } from "react-router-dom";

const link = "font-semibold text-accent underline underline-offset-4";

/** Only links to this site and to GitHub become clickable. Anything else stays as its text. */
function inline(line: string, onNavigate: (url: string) => void) {
  return line.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g).map((part, i) => {
    const bold = /^\*\*(.+)\*\*$/.exec(part);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (!m) return <Fragment key={i}>{part}</Fragment>;
    const [, label, url] = m as unknown as [string, string, string];
    if (/^\/(?!\/)/.test(url)) return <Link key={i} to={url} onClick={() => onNavigate(url)} className={link}>{label}</Link>;
    if (url.startsWith("https://github.com/")) return <a key={i} href={url} target="_blank" rel="noreferrer" className={link}>{label}</a>;
    return <Fragment key={i}>{label}</Fragment>;
  });
}

export const Answer = ({ text, onNavigate }: { text: string; onNavigate: (url: string) => void }) => (
  <>{text.split("\n").filter((l) => l.trim()).map((l, i) => <p key={i} className="mt-1.5 first:mt-0">{inline(l.replace(/^\s*[-*]\s+/, "• "), onNavigate)}</p>)}</>
);
