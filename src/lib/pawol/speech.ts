import { speechRate, speechPause, ttsLangMap, type Lang, type Level } from "./data";

/* Types minimaux pour l'API Web Speech (pas dans les libs TS standard) */
export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
}

export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

type RecognitionCtor = new () => SpeechRecognitionLike;

export function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function createRecognition(lang: string): SpeechRecognitionLike | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = lang;
  return rec;
}

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function splitIntoChunks(text: string): string[] {
  const parts = text.match(/[^.!?]+[.!?]*/g) ?? [text];
  return parts.map((p) => p.trim()).filter(Boolean);
}

export function cancelSpeech() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

/**
 * Lit un texte à voix haute, découpé en phrases, avec un débit et des pauses
 * liés au niveau de l'utilisateur (très lent pour un débutant).
 */
export function speak(
  text: string,
  lang: Lang,
  level: Level | null,
  onDone?: () => void,
): void {
  if (!ttsSupported()) {
    onDone?.();
    return;
  }
  window.speechSynthesis.cancel();
  const rate = speechRate(level);
  const pauseMs = speechPause(level);
  const chunks = splitIntoChunks(text);
  let i = 0;

  const speakNext = () => {
    if (i >= chunks.length) {
      onDone?.();
      return;
    }
    const utter = new SpeechSynthesisUtterance(chunks[i]);
    utter.lang = ttsLangMap[lang];
    utter.rate = rate;
    const next = () => {
      i++;
      window.setTimeout(speakNext, pauseMs);
    };
    utter.onend = next;
    utter.onerror = next;
    window.speechSynthesis.speak(utter);
  };
  speakNext();
}

export function speakWord(
  word: string,
  lang: Lang,
  level: Level | null,
  slow = false,
) {
  if (!ttsSupported()) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(word);
  utter.lang = ttsLangMap[lang];
  utter.rate = speechRate(level) * (slow ? 0.55 : 0.9);
  window.speechSynthesis.speak(utter);
}
