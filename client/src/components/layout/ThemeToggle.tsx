import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const dark = useTheme() === "dark";
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Dark mode" title={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setTheme(dark ? "light" : "dark")} className="group grid h-11 place-items-center">
      <span className="relative flex h-9 w-[4.25rem] items-center justify-between rounded-full bg-sunken px-2.5 text-dim shadow-[inset_0_1px_3px_#0e173033,0_0_0_1px_var(--line)]">
        <Sun aria-hidden className="size-4" /><Moon aria-hidden className="size-4" />
        <span aria-hidden className={`absolute left-1 top-1 grid size-7 place-items-center rounded-full transition-transform duration-500 ease-machine ${dark ? "translate-x-8 bg-electric text-white shadow-[0_0_18px_#2f63f6]" : "bg-white text-[#0e1730] shadow-[0_2px_6px_#0e173040]"}`}>
          {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
        </span>
      </span>
    </button>
  );
}
