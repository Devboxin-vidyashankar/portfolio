/**
 * Voice in and out. The question is recorded here and turned into text on the server, which works in every current
 * browser. Answers are read with the browser's own voices.
 */
export type VoiceLang = "en" | "hi";

export const canListen = !!navigator.mediaDevices?.getUserMedia && "MediaRecorder" in window;
export const canSpeak = "speechSynthesis" in window;

const QUIET_AFTER_SPEECH = 1500, NOTHING_SAID = 8000, LONGEST = 30_000;

export interface Listening {
  /** Ends the recording and sends it. */
  finish(): void;
  /** Throws the recording away. */
  cancel(): void;
}

/** Records one question, ending by itself after a pause. */
export function listen(on: { audio: (a: Blob) => void; error: (message: string) => void; end: () => void }): Listening {
  // Made during the tap: one made later may stay suspended and hear nothing.
  const context = new AudioContext();
  let recorder: MediaRecorder | null = null, timer = 0, discard = false, stopped = false;
  const release = () => { clearInterval(timer); recorder?.stream.getTracks().forEach((t) => t.stop()); void context.close(); };
  const stop = (keep: boolean) => {
    if (stopped) return;
    stopped = true; discard = !keep;
    if (recorder) recorder.stop(); else on.end();
  };

  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then((stream) => {
    if (stopped) { stream.getTracks().forEach((t) => t.stop()); void context.close(); return; }
    void context.resume();
    const chunks: Blob[] = [];
    recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 });
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      release();
      if (!discard) on.audio(new Blob(chunks, { type: recorder!.mimeType || "audio/webm" }));
      on.end();
    };
    recorder.start();

    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    const wave = new Float32Array(analyser.fftSize);
    const started = Date.now();
    let floor = 1, heard = 0;
    timer = window.setInterval(() => {
      analyser.getFloatTimeDomainData(wave);
      const level = Math.sqrt(wave.reduce((n, v) => n + v * v, 0) / wave.length);
      floor = Math.min(floor, level);
      const now = Date.now();
      if (level > Math.max(0.012, Math.min(floor * 3, 0.05))) heard = now;
      if ((heard && now - heard > QUIET_AFTER_SPEECH) || now - started > LONGEST) stop(true);
      else if (!heard && now - started > NOTHING_SAID) { stop(false); on.error("I did not hear anything. Check that the right microphone is selected, then try again."); }
    }, 100);
  }).catch((e: DOMException) => {
    void context.close();
    if (stopped) return;
    stopped = true;
    on.error(e.name === "NotAllowedError" ? "Microphone access is blocked. Click the icon beside the address bar, allow the microphone, then try again."
      : e.name === "NotFoundError" ? "No microphone was found on this device."
      : "The microphone could not be started. Another app may be using it.");
    on.end();
  });

  return { finish: () => stop(true), cancel: () => stop(false) };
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
