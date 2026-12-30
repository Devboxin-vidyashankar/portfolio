import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mic, SendHorizontal, Square, Volume2, VolumeX, X } from "lucide-react";
import { site } from "@/data/site";
import { streamChat, type ChatTurn } from "@/services/chat";
import { cn } from "@/utils/cn";
import { Answer } from "./Answer";
import { canListen, canSpeak, hush, listen, say, sentences, type VoiceLang } from "./speech";

const suggestions = [`What does ${site.firstName} do?`, "Which services does he provide?", "Tell me about his AI work", `${site.firstName} को क्या-क्या आता है?`];
const icon = "grid size-11 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-40";

/** Stays mounted while closed, so the conversation is still there on return. */
export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [aloud, setAloud] = useState(false);
  const [lang, setLang] = useState<VoiceLang>("en-IN");
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const stopMic = useRef<(() => void) | null>(null);
  /** Read inside the stream, so muting works while an answer is arriving. */
  const speaking = useRef(false);

  const silence = () => { speaking.current = false; hush(); };
  const stop = () => { request.current?.abort(); stopMic.current?.(); silence(); };

  useEffect(() => () => { request.current?.abort(); stopMic.current?.(); hush(); }, []);
  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }); else { stopMic.current?.(); speaking.current = false; hush(); } }, [open]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [turns, error, open]);

  async function ask(question: string, spokenQuestion = false) {
    const q = question.trim();
    if (!q || busy) return;
    hush();
    // A spoken question gets a spoken answer.
    speaking.current = canSpeak && (aloud || spokenQuestion);
    // Some phones only allow speech that starts during a tap.
    if (speaking.current) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    const history: ChatTurn[] = [...turns, { role: "user", content: q }];
    setTurns(history); setDraft(""); setError(""); setBusy(true);
    const abort = new AbortController();
    request.current = abort;
    let answer = "", pending = "";
    try {
      await streamChat(history, (t) => {
        answer += t; pending += t;
        setTurns([...history, { role: "assistant", content: answer }]);
        const [ready, rest] = sentences(pending);
        pending = rest;
        if (ready && speaking.current) say(ready);
      }, abort.signal);
      if (speaking.current) say(pending);
    } catch (e) {
      // A question with no answer is dropped, so the conversation stays in turns.
      if (!answer) { setTurns(turns); setDraft(q); }
      if (!abort.signal.aborted) setError(e instanceof Error && e.name === "Error" ? e.message : "The assistant could not be reached. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function talk() {
    if (listening) { stopMic.current?.(); return; }
    silence(); setError(""); setListening(true);
    stopMic.current = listen(lang, {
      text: setDraft,
      final: (t) => void ask(t, true),
      error: setError,
      end: () => setListening(false),
    });
  }

  const submit = (e: FormEvent) => { e.preventDefault(); void ask(draft); };
  // On a phone the panel covers the page, so it steps aside to show what was linked.
  const navigated = () => { if (window.innerWidth < 640) onClose(); };

  return (
    <div id="chat-panel" role="dialog" aria-label={`Ask about ${site.firstName}`} data-lenis-prevent hidden={!open}
      onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}
      className={cn("fixed inset-x-2 bottom-2 z-55 h-[min(36rem,calc(100svh-1rem))] flex-col overflow-hidden rounded-2xl bg-surface text-ink shadow-[var(--panel-shadow)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[25rem]", open && "flex")}>
      <div className="flex items-center gap-1 border-b border-line py-2 pl-4 pr-2">
        <h2 className="wide flex-1 text-lg">Ask about {site.firstName}</h2>
        {canListen && (
          <button type="button" onClick={() => setLang(lang === "en-IN" ? "hi-IN" : "en-IN")} title="Language you will speak" aria-label={`Voice input language: ${lang === "en-IN" ? "English" : "Hindi"}. Change`} className={cn(icon, "font-semibold text-soft hover:text-accent")}>{lang === "en-IN" ? "EN" : "हिं"}</button>
        )}
        {canSpeak && (
          <button type="button" aria-pressed={aloud} aria-label="Read answers aloud" title="Read answers aloud" onClick={() => { if (aloud) silence(); setAloud(!aloud); }} className={cn(icon, aloud ? "text-accent" : "text-soft hover:text-accent")}>{aloud ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}</button>
        )}
        <button type="button" aria-label="Close assistant" onClick={onClose} className={cn(icon, "text-soft hover:text-accent")}><X className="size-5" /></button>
      </div>

      <div ref={log} className="flex-1 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite" aria-busy={busy}>
        <p className="max-w-[90%] rounded-2xl rounded-bl-sm bg-sunken px-3.5 py-2.5">Hi! Ask me about {site.firstName}'s skills, services or projects. Type or speak, in English or Hindi.</p>
        {turns.map((t, i) => (
          <div key={i} className={cn("mt-3 w-fit max-w-[90%] break-words rounded-2xl px-3.5 py-2.5", t.role === "user" ? "ml-auto rounded-br-sm bg-electric text-white" : "rounded-bl-sm bg-sunken")}>
            {t.role === "user" ? t.content : <Answer text={t.content} onNavigate={navigated} />}
          </div>
        ))}
        {busy && turns.at(-1)?.role === "user" && <p className="mt-3 animate-pulse text-dim">Thinking…</p>}
        {error && <p role="alert" className="mt-3 text-bad">{error}</p>}
        {!turns.length && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {suggestions.map((s) => <li key={s}><button type="button" onClick={() => void ask(s)} className="min-h-10 rounded-lg border border-line px-3 text-left text-[0.95rem] text-soft hover:border-ink hover:text-ink">{s}</button></li>)}
          </ul>
        )}
      </div>

      <form onSubmit={submit} className="flex items-center gap-1.5 border-t border-line p-2">
        {canListen && (
          <button type="button" onClick={talk} disabled={busy} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Ask by voice"} title="Ask by voice"
            className={cn(icon, listening ? "animate-pulse bg-electric text-white" : "text-soft hover:text-accent")}><Mic className="size-5" /></button>
        )}
        <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} readOnly={listening} maxLength={1000} aria-label="Your question" placeholder={listening ? "Listening…" : "Type your question"} className="field min-w-0 flex-1" />
        {busy
          ? <button type="button" onClick={stop} aria-label="Stop answering" className={cn(icon, "bg-ink text-bg")}><Square className="size-4" /></button>
          : <button type="submit" disabled={!draft.trim()} aria-label="Send" className={cn(icon, "bg-electric text-white")}><SendHorizontal className="size-5" /></button>}
      </form>
      <p className="px-3 pb-2 text-xs text-dim">AI answers can be wrong. Questions go to an AI provider{canListen ? "; voice input is processed by your browser's speech service" : ""}.</p>
    </div>
  );
}
