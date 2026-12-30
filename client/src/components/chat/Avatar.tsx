import { cn } from "@/utils/cn";

/** The agent's face, cut from Vidyashankar's photograph. */
export const Avatar = ({ className }: { className?: string }) => <img src="/images/agent-avatar.jpg" alt="" aria-hidden className={cn("block shrink-0 rounded-full bg-sunken object-cover", className)} />;
