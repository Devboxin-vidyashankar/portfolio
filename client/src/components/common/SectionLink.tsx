import type { ComponentProps } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { scrollToId } from "@/utils/scroll";

type Props = Omit<ComponentProps<"a">, "href"> & { to: string; subject?: string };

/** A real link to a section. Works from any page, and in a new tab. */
export function SectionLink({ to, subject, onClick, ...props }: Props) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (
    <a
      href={`/#${to}`}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        if (subject) window.dispatchEvent(new CustomEvent("contact:subject", { detail: subject }));
        if (pathname === "/") {
          window.history.replaceState(window.history.state, "", `/#${to}`);
          scrollToId(to);
        } else navigate(`/#${to}`);
      }}
      {...props}
    />
  );
}
