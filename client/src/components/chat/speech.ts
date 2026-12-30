/** Voice in and out with what the browser provides, so there is nothing to pay for or configure. */
export type VoiceLang = "en-IN" | "hi-IN";

interface Recognition {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}
const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;

export const canListen = !!Ctor;
export const canSpeak = "speechSynthesis" in window;

/** Hears one question. Returns a function that cancels it. */
export function listen(lang: VoiceLang, on: { text: (t: string) => void; final: (t: string) => void; error: (message: string) => void; end: () => void }) {
  const r = new Ctor!();
  r.lang = lang;
  r.interimResults = true;
  r.continuous = false;
  r.onresult = (e) => {
    const results = Array.from(e.results);
    const text = results.map((x) => x[0]!.transcript).join("");
    on.text(text);
    if (results.at(-1)?.isFinal) on.final(text);
  };
  r.onerror = (e) => {
    if (e.error === "aborted") return;
    on.error(e.error === "not-allowed" ? "Microphone access is blocked. Allow it in the browser to talk."
      : e.error === "no-speech" ? "I did not hear anything. Try again."
      : "Voice input is not working in this browser right now. You can type instead.");
  };
  r.onend = on.end;
  r.start();
  return () => r.abort();
}

/** Drops link targets and list marks, which should not be read out. */
const spoken = (t: string) => t.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "").replace(/[*_`#]|^\s*-\s+/gm, "").trim();

/** Queued after anything already being said. */
export function say(text: string) {
  const clean = spoken(text);
  if (!clean) return;
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = /[\u0900-\u097f]/.test(clean) ? "hi-IN" : "en-IN";
  const voices = speechSynthesis.getVoices();
  const voice = voices.find((v) => v.lang === u.lang) ?? voices.find((v) => v.lang.startsWith(u.lang.slice(0, 2)));
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}

export const hush = () => { if (canSpeak) speechSynthesis.cancel(); };

/** Splits off the finished sentences, so speaking can start before the whole answer has arrived. */
export function sentences(pending: string): [ready: string, rest: string] {
  const m = /^[\s\S]*(?:[.!?।](?=\s)|\n)/.exec(pending);
  return m ? [m[0], pending.slice(m[0].length)] : ["", pending];
}
