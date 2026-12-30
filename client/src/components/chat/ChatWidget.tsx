import { lazy, Suspense, useState } from "react";
import { MessageCircle } from "lucide-react";
import { site } from "@/data/site";
import { apiBase } from "@/services/api";
import { cn } from "@/utils/cn";

const ChatPanel = lazy(() => import("./ChatPanel"));

/** The assistant's button on every page. The panel loads on first use. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  // A static-only build has no server to answer.
  if (!apiBase) return null;
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls="chat-panel" aria-label={`Ask about ${site.firstName}`} onClick={() => { setUsed(true); setOpen(true); }}
        className={cn("fixed bottom-4 right-4 z-55 flex min-h-13 items-center gap-2.5 rounded-full bg-electric px-4 font-semibold text-white shadow-[0_10px_28px_-8px_#0b163099] transition-colors hover:bg-ink hover:text-bg sm:bottom-5 sm:right-5 sm:px-5", open && "hidden")}>
        <MessageCircle className="size-6" /><span className="max-sm:hidden">Ask about me</span>
      </button>
      {used && <Suspense fallback={null}><ChatPanel open={open} onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}
