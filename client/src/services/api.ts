import type { GithubPayload } from "@/types";

/** Same-origin by default. Set VITE_API_BASE_URL to an empty string for a static-only build. */
export const apiBase: string = import.meta.env.VITE_API_BASE_URL ?? "/api";

export interface ContactInput { name: string; email: string; subject: string; message: string; website: string; elapsed: number }
export type ContactResult = { ok: true } | { ok: false; message: string; fields?: Record<string, string> };

export async function sendContact(input: ContactInput): Promise<ContactResult> {
  const offline = "The message could not be sent. Check your connection and try again.";
  try {
    const res = await fetch(`${apiBase}/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input), signal: AbortSignal.timeout(20000) });
    if (res.ok) return { ok: true };
    const body = (await res.json().catch(() => null)) as { error?: { message?: string; fields?: Record<string, string> } } | null;
    return { ok: false, message: body?.error?.message ?? offline, fields: body?.error?.fields };
  } catch {
    return { ok: false, message: offline };
  }
}

export async function fetchGithub(signal: AbortSignal): Promise<GithubPayload | null> {
  if (!apiBase) return null;
  try {
    const res = await fetch(`${apiBase}/github`, { signal });
    return res.status === 200 ? ((await res.json()) as GithubPayload) : null;
  } catch {
    return null;
  }
}
