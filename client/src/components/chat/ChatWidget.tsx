import { lazy, Suspense, useState } from "react";
import { apiBase } from "@/services/api";
import { cn } from "@/utils/cn";
import { Avatar } from "./Avatar";

const AgentRoom = lazy(() => import("./AgentRoom"));

/** The agent's button on every page. The meeting room loads on first use. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  // A static-only build has no server to answer.
  if (!apiBase) return null;
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls="chat-panel" aria-label="Open Vidya AI Agent" onClick={() => { setUsed(true); setOpen(true); }}
        className={cn("fixed bottom-4 right-4 z-55 flex items-center gap-3 rounded-full bg-electric p-1 font-semibold text-white shadow-[0_10px_28px_-8px_#0b163099] transition-transform duration-300 ease-machine hover:scale-[1.04] sm:bottom-5 sm:right-5 sm:pr-5", open && "hidden")}>
        <span className="relative">
          <Avatar className="size-14 ring-2 ring-white" />
          <span aria-hidden className="absolute bottom-0.5 right-0.5 size-3.5 rounded-full border-2 border-white bg-[#22c55e]" />
        </span>
        <span className="text-left leading-tight max-sm:hidden">Vidya AI Agent<span className="block text-sm font-medium opacity-85">Ask about me</span></span>
      </button>
      {used && <Suspense fallback={null}><AgentRoom open={open} onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}
