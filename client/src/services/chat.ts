import { apiBase } from "./api";

export interface ChatTurn { role: "user" | "assistant"; content: string }

/** Sends the recent conversation and passes the answer on as it arrives. Throws with a message fit for the visitor. */
export async function streamChat(turns: ChatTurn[], onText: (t: string) => void, signal: AbortSignal) {
  const offline = "The assistant could not be reached. Check your connection and try again.";
  // The API takes at most 12 turns, starting with the visitor.
  let messages = turns.slice(-11);
  while (messages[0]?.role !== "user") messages = messages.slice(1);

  const res = await fetch(`${apiBase}/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages }), signal });
  if (!res.ok || !res.body) {
    const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(body?.error?.message ?? offline);
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) throw new Error(offline); // The stream must finish with "done".
    buffer += value;
    const events = buffer.split("\n\n");
    buffer = events.pop()!;
    for (const e of events) {
      const data = JSON.parse(e.slice(6)) as { t?: string; done?: boolean; error?: string };
      if (data.error) throw new Error(data.error);
      if (data.done) return;
      if (data.t) onText(data.t);
    }
  }
}

/** Sends one recorded question and returns what was said. */
export async function transcribe(audio: Blob, lang: "en" | "hi", signal: AbortSignal): Promise<string> {
  const res = await fetch(`${apiBase}/transcribe?lang=${lang}`, { method: "POST", headers: { "Content-Type": audio.type }, body: audio, signal });
  const body = (await res.json().catch(() => null)) as { text?: string; error?: { message?: string } } | null;
  if (!res.ok) throw new Error(body?.error?.message ?? "Your voice could not be processed. Please try again.");
  return body?.text ?? "";
}
