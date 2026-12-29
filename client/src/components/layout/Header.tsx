import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { Monogram } from "@/components/common/Monogram";
import { SectionLink } from "@/components/common/SectionLink";
import { scrollToId } from "@/utils/scroll";
import { site } from "@/data/site";
import { cn } from "@/utils/cn";
import { ThemeToggle } from "./ThemeToggle";

const items = [
  ["about", "About"], ["skills", "Skills"], ["work", "Work"], ["architecture", "Architecture"], ["ai", "AI"], ["journey", "Journey"],
] as const;

export function Header({ active }: { active: string | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-[background,box-shadow] duration-500", scrolled && "bg-bg/85 shadow-[0_1px_0_var(--line)] backdrop-blur-lg")}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2 focus:text-bg">Skip to content</a>
      <div className="gutter"><div className="frame flex h-17 items-center justify-between gap-4">
        <Link to="/" onClick={() => scrollToId(null)} aria-label={`${site.name}, home`} className="-ml-2 flex min-h-11 items-center gap-3 p-2 text-ink">
          <Monogram className="h-6 text-accent" /><span className="wide hidden text-base sm:block lg:max-xl:hidden">{site.name}</span>
        </Link>
        <div className="flex items-center gap-2">
          <nav aria-label="Main" className="hidden items-center lg:flex">
            {items.map(([id, label]) => (
              <SectionLink key={id} to={id} aria-current={active === id ? "true" : undefined}
                className={cn("relative flex min-h-11 items-center px-3.5 text-base transition-colors after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-electric after:transition-transform after:duration-300", active === id ? "text-ink after:scale-x-100" : "text-soft hover:text-ink")}>
                {label}
              </SectionLink>
            ))}
          </nav>
          <div className="lg:ml-3"><ThemeToggle /></div>
          <SectionLink to="contact" className="ml-2 hidden min-h-10 items-center rounded-[10px] bg-ink px-5 font-medium text-bg transition-colors hover:bg-electric hover:text-white lg:flex">Contact me</SectionLink>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger aria-label="Open menu" className="-mr-2 grid size-12 place-items-center lg:hidden"><Menu /></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content aria-describedby={undefined} data-lenis-prevent onCloseAutoFocus={(e) => e.preventDefault()} className="rise fixed inset-0 z-60 overflow-y-auto bg-bg px-6 pb-10 text-ink [animation-duration:.35s] lg:hidden">
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <div className="flex h-17 items-center justify-between"><Monogram className="h-6 text-accent" /><Dialog.Close aria-label="Close menu" className="-mr-2 grid size-12 place-items-center"><X /></Dialog.Close></div>
                <nav aria-label="Mobile" className="mt-4 grid">
                  {[...items, ["contact", "Contact"] as const].map(([id, label]) => (
                    <SectionLink key={id} to={id} onClick={() => setOpen(false)} className="display border-b border-line py-4 text-3xl">{label}</SectionLink>
                  ))}
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div></div>
    </header>
  );
}
