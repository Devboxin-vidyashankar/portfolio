import { useEffect, useRef, useState, type FormEvent } from "react";
import { Dialog } from "radix-ui";
import { Mic, SendHorizontal, Square, Volume2, VolumeX, X } from "lucide-react";
import { site } from "@/data/site";
import { streamChat, transcribe, type ChatTurn } from "@/services/chat";
import { cn } from "@/utils/cn";
import { cover } from "@/components/3d/store";
import { scrollToId } from "@/utils/scroll";
import { Answer } from "./Answer";
import { Avatar } from "./Avatar";
import { MeetingRoom, type Box, type Mood } from "./MeetingRoom";
import { canListen, canSpeak, hush, listen, say, sentences, type Listening, type VoiceLang } from "./speech";

const suggestions = [`What does ${site.firstName} do?`, "Which services does he provide?", "Tell me about his AI work", `${site.firstName} को क्या-क्या आता है?`];
const icon = "grid size-11 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-40";

/**
 * Where the room and its wall screen go. On wide screens the conversation sits on the wall screen itself; on narrow or
 * short ones the room is a band across the top and the conversation is below it.
 */
function layout(w: number, h: number): { wall: boolean; band: number; screen: Box } {
  const wall = w >= 900 && h >= 560;
  const band = wall ? h : Math.round(h * 0.3);
  const height = Math.round(band * (wall ? 0.63 : 0.56));
  const width = Math.round(wall ? Math.min(w * 0.62, height * 1.85) : Math.min(w * 0.64, height * 1.8));
  return { wall, band, screen: { left: Math.round((w - width) / 2), top: Math.round(band * (wall ? 0.035 : 0.06)), width, height } };
}
function useViewport() {
  const [size, set] = useState(() => layout(window.innerWidth, window.innerHeight));
  useEffect(() => {
    const f = () => set(layout(window.innerWidth, window.innerHeight));
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return size;
}

/** Stays mounted while closed, so the conversation is still there on return. */
export default function AgentRoom({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [aloud, setAloud] = useState(false);
  const [lang, setLang] = useState<VoiceLang>("en");
  const view = useViewport();
  const input = useRef<HTMLInputElement>(null);
  // State, not a ref: the dialog's content appears a moment after it opens.
  const [log, setLog] = useState<HTMLDivElement | null>(null);
  const request = useRef<AbortController | null>(null);
  const [transcribing, setTranscribing] = useState(false);
  const mic = useRef<Listening | null>(null);
  const heard = useRef<AbortController | null>(null);
  /** Read inside the stream, so muting works while an answer is arriving. */
  const speaking = useRef(false);

  const silence = () => { speaking.current = false; hush(); };
  const dropVoice = () => { mic.current?.cancel(); heard.current?.abort(); };
  const stop = () => { request.current?.abort(); dropVoice(); silence(); };

  useEffect(() => () => { request.current?.abort(); mic.current?.cancel(); heard.current?.abort(); hush(); }, []);
  // The page's own 3D rests while the room covers it.
  useEffect(() => { cover.set(open); if (!open) { mic.current?.cancel(); heard.current?.abort(); speaking.current = false; hush(); } return () => cover.set(false); }, [open]);
  // The greeting stays at the top until there is a conversation to follow.
  useEffect(() => { if (turns.length || error) log?.scrollTo({ top: log.scrollHeight }); }, [log, turns, error]);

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
    if (listening) { mic.current?.finish(); return; }
    silence(); setError(""); setListening(true);
    // Lets the answer be read aloud later, on phones that only allow speech begun by a tap.
    if (canSpeak) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    mic.current = listen({
      audio: (a) => void understand(a),
      error: setError,
      end: () => setListening(false),
    });
  }

  async function understand(audio: Blob) {
    const abort = new AbortController();
    heard.current = abort;
    setTranscribing(true);
    try {
      const text = await transcribe(audio, lang, abort.signal);
      if (abort.signal.aborted) return;
      if (text) await ask(text, true);
      else setError("I could not make out any words. Please try again.");
    } catch (e) {
      if (!abort.signal.aborted) setError(e instanceof Error && e.name === "Error" ? e.message : "The assistant could not be reached. Please try again.");
    } finally {
      setTranscribing(false);
    }
  }

  const submit = (e: FormEvent) => { e.preventDefault(); void ask(draft); };
  // The room covers the page, so it closes to show what was linked. The same link twice must still scroll there.
  const navigated = (url: string) => { onClose(); const id = url.split("#")[1]; if (id) setTimeout(() => scrollToId(id), 120); };
  const mood: Mood = listening || draft ? "listening" : transcribing ? "thinking" : busy ? (turns.at(-1)?.role === "user" ? "thinking" : "answering") : "idle";
  const status = { idle: "Ready to answer", listening: "Listening", thinking: "Thinking", answering: "Answering" }[mood];
  const head = cn(icon, "text-[#b9c6e4] hover:bg-white/10 hover:text-white");

  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Content id="chat-panel" aria-describedby={undefined} data-lenis-prevent className="fixed inset-0 z-70 overflow-hidden text-ink"
          onOpenAutoFocus={(e) => { e.preventDefault(); input.current?.focus({ preventScroll: true }); }}>
          <div className="absolute inset-x-0 top-0" style={{ height: view.band }}><MeetingRoom screen={view.screen} mood={mood} /></div>

          {/* The wall screen. It keeps its dark look in both themes, as a projector screen does. */}
          <div data-theme="dark" className={cn("absolute flex flex-col overflow-hidden bg-[#0b1224] text-[#eef2fa] [--ink:#eef2fa] [--surface:#141d36] [--sunken:#17213d] [--accent:#8fb1ff] [--dim:#8a96ad] [--soft:#b6c1d4] [--line:#b4c8ff2e] [--bad:#ff9f98]", !view.wall && "inset-x-0 bottom-0 rounded-t-2xl shadow-[0_-10px_30px_-12px_#000a]")} style={view.wall ? view.screen : { top: view.band - 12 }}>
            <div className="flex items-center gap-2 border-b border-line py-1.5 pl-3 pr-1.5">
              <Avatar className="size-10 ring-2 ring-[#2a60f5]" />
              <div className="min-w-0 flex-1 leading-tight">
                <Dialog.Title className="wide m-0 truncate text-lg">Vidya AI Agent</Dialog.Title>
                <p className="flex items-center gap-1.5 text-xs text-dim"><span className={cn("size-1.5 rounded-full bg-[#4ade9a]", mood !== "idle" && "animate-pulse")} />{status}</p>
              </div>
              {canListen && <button type="button" onClick={() => setLang(lang === "en" ? "hi" : "en")} title="Language you will speak" aria-label={`Voice input language: ${lang === "en" ? "English" : "Hindi"}. Change`} className={cn(head, "font-semibold")}>{lang === "en" ? "EN" : "हिं"}</button>}
              {canSpeak && <button type="button" aria-pressed={aloud} aria-label="Read answers aloud" title="Read answers aloud" onClick={() => { if (aloud) silence(); setAloud(!aloud); }} className={cn(head, aloud && "text-[#8fb1ff]")}>{aloud ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}</button>}
              <button type="button" aria-label="Leave the meeting room" title="Back to the website" onClick={onClose} className={head}><X className="size-5" /></button>
            </div>

            <div ref={setLog} className="flex-1 overflow-y-auto overscroll-contain px-4 py-3 text-[1.02rem]" aria-live="polite" aria-busy={busy}>
              <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-sunken px-3.5 py-2.5">Hi! I am Vidya AI Agent. Ask me about {site.firstName}'s skills, services or projects. Type or speak, in English or Hindi.</p>
              {turns.map((t, i) => (
                <div key={i} className={cn("mt-3 w-fit max-w-[85%] break-words rounded-2xl px-3.5 py-2.5", t.role === "user" ? "ml-auto rounded-br-sm bg-[#2a60f5] text-white" : "rounded-bl-sm bg-sunken")}>
                  {t.role === "user" ? t.content : <Answer text={t.content} onNavigate={navigated} />}
                </div>
              ))}
              {busy && turns.at(-1)?.role === "user" && <p className="mt-3 animate-pulse text-dim">Thinking…</p>}
              {error && <p role="alert" className="mt-3 text-bad">{error}</p>}
              {!turns.length && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {suggestions.map((q) => <li key={q}><button type="button" onClick={() => void ask(q)} className="min-h-10 rounded-lg border border-line px-3 text-left text-[0.95rem] text-soft hover:border-ink hover:text-ink">{q}</button></li>)}
                </ul>
              )}
            </div>

            <form onSubmit={submit} className="flex items-center gap-1.5 border-t border-line p-2">
              {canListen && <button type="button" onClick={talk} disabled={busy || transcribing} aria-pressed={listening} aria-label={listening ? "Stop and send" : "Ask by voice"} title={listening ? "Stop and send" : "Ask by voice"} className={cn(head, listening && "animate-pulse bg-[#2a60f5] text-white")}><Mic className="size-5" /></button>}
              <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} readOnly={listening || transcribing} maxLength={1000} aria-label="Your question" placeholder={listening ? "Listening… pause or tap the mic to send" : transcribing ? "Understanding…" : "Type your question"} className="field min-w-0 flex-1" />
              {busy
                ? <button type="button" onClick={stop} aria-label="Stop answering" className={cn(icon, "bg-white text-[#0b1224]")}><Square className="size-4" /></button>
                : <button type="submit" disabled={!draft.trim()} aria-label="Send" className={cn(icon, "bg-[#2a60f5] text-white")}><SendHorizontal className="size-5" /></button>}
            </form>
            <p className="px-3 pb-1.5 text-[0.7rem] text-dim">AI answers can be wrong. Questions go to an AI provider{canListen ? ", including voice recordings" : ""}.</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
