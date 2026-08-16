import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { greetings, recogLangMap, type Lang, type Level } from "@/lib/pawol/data";
import {
  cancelSpeech,
  createRecognition,
  getRecognitionCtor,
  speak,
  type SpeechRecognitionLike,
} from "@/lib/pawol/speech";
import { chatWithTutor } from "@/lib/pawol/tutor.functions";

interface Message {
  id: number;
  who: "mine" | "theirs";
  text: string;
  correction?: string | null;
  time: string;
}

interface CallScreenProps {
  lang: Lang;
  level: Level;
  onStatusChange: (status: string) => void;
  onHangUp: () => void;
}

function nowLabel() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function words(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Détecte quand le micro a simplement réentendu la voix du prof. */
function isEchoOfTeacher(heard: string, spoken: string) {
  if (!spoken) return false;
  const h = words(heard);
  const s = new Set(words(spoken));
  if (h.length < 2) return false;
  const overlap = h.filter((w) => s.has(w)).length / h.length;
  return overlap >= 0.6;
}

export function CallScreen({ lang, level, onStatusChange, onHangUp }: CallScreenProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [interim, setInterim] = useState("");
  const [typing, setTyping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [callStatus, setCallStatus] = useState("Listening...");
  const [barsMode, setBarsMode] = useState<"listening" | "speaking" | "paused">("listening");

  const askTutor = useServerFn(chatWithTutor);
  const threadRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const historyRef = useRef<{ role: "user" | "assistant"; content: string }[]>([]);
  const idRef = useRef(0);
  const activeRef = useRef(true);
  const mutedRef = useRef(false);
  const aiSpeakingRef = useRef(false);
  const lastSpokenRef = useRef("");
  const muteUntilRef = useRef(0);
  const greetedRef = useRef(false);


  const nextId = () => ++idRef.current;

  const pushMessage = useCallback((msg: Omit<Message, "id" | "time">) => {
    setMessages((prev) => [...prev, { ...msg, id: nextId(), time: nowLabel() }]);
  }, []);

  const startListening = useCallback(() => {
    const rec = recognitionRef.current;
    if (!rec || !activeRef.current || mutedRef.current || aiSpeakingRef.current) return;
    rec.lang = recogLangMap[lang];
    try {
      rec.start();
    } catch {
      /* déjà démarré */
    }
  }, [lang]);

  const say = useCallback(
    (text: string) => {
      aiSpeakingRef.current = true;
      lastSpokenRef.current = text;
      setInterim("");
      // abort() (et non stop()) jette les résultats en cours : sinon la voix du
      // prof captée par le micro finit dans les messages de l'utilisateur.
      try {
        recognitionRef.current?.abort();
      } catch {
        /* ignore */
      }
      setCallStatus("Speaking...");
      setBarsMode("speaking");
      speak(text, lang, level, () => {
        aiSpeakingRef.current = false;
        // courte garde après la fin de la voix (échos / fin de buffer)
        muteUntilRef.current = Date.now() + 250;
        if (activeRef.current && !mutedRef.current) {
          setCallStatus("Listening...");
          setBarsMode("listening");
          window.setTimeout(startListening, 120);
        }
      });

    },
    [lang, level, startListening],
  );

  const sendToTutor = useCallback(
    async (userText: string) => {
      historyRef.current.push({ role: "user", content: userText });
      setTyping(true);
      try {
        const res = await askTutor({
          data: { lang, level, history: historyRef.current },
        });
        historyRef.current.push({ role: "assistant", content: res.reply });
        setTyping(false);
        pushMessage({ who: "theirs", text: res.reply, correction: res.correction });
        say(res.reply);
      } catch {
        setTyping(false);
        pushMessage({
          who: "theirs",
          text: "Sorry, there was a connection problem. Please try again.",
        });
      }
    },
    [askTutor, lang, level, pushMessage, say],
  );

  /* Démarrage de l'appel : salutation + micro automatique */
  useEffect(() => {
    activeRef.current = true;
    const greeting = greetings[lang];
    // En dev, React monte l'effet deux fois : sans ce garde le prof salue 2 fois.
    const firstRun = !greetedRef.current;
    if (firstRun) {
      greetedRef.current = true;
      pushMessage({ who: "theirs", text: greeting });
    }

    const rec = createRecognition(recogLangMap[lang]);
    recognitionRef.current = rec;

    if (rec) {

      rec.onresult = (event) => {
        // Ignore tout ce qui arrive pendant que le prof parle (ou juste après) :
        // c'est l'écho du haut-parleur, pas l'utilisateur.
        if (aiSpeakingRef.current || Date.now() < muteUntilRef.current) {
          setInterim("");
          return;
        }
        let interimText = "";
        let finalText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (!result) continue;
          const chunk = result[0]?.transcript ?? "";
          if (result.isFinal) finalText += chunk;
          else interimText += chunk;
        }
        if (interimText) setInterim(interimText);
        const said = finalText.trim();
        if (said) {
          setInterim("");
          if (isEchoOfTeacher(said, lastSpokenRef.current)) return;
          pushMessage({ who: "mine", text: said });
          void sendToTutor(said);
        }
      };
      rec.onend = () => {
        if (activeRef.current && !mutedRef.current && !aiSpeakingRef.current) {
          window.setTimeout(startListening, 60);
        }
      };
      rec.onerror = (e) => {
        if (e.error === "no-speech" || e.error === "aborted") return;
        setCallStatus("Microphone issue, reconnecting...");
      };
      // On ouvre le micro tout de suite : plus besoin d'attendre la fin du prof.
      window.setTimeout(startListening, 50);
    } else {
      setCallStatus("Speech recognition is not available in this browser");
      setBarsMode("paused");
    }

    if (firstRun) say(greeting);


    return () => {
      activeRef.current = false;
      const current = recognitionRef.current;
      if (current) {
        current.onresult = null;
        current.onend = null;
        current.onerror = null;
        current.abort();
      }
      cancelSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    onStatusChange(callStatus);
  }, [callStatus, onStatusChange]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, interim, typing]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    mutedRef.current = next;
    if (next) {
      recognitionRef.current?.stop();
      setCallStatus("Microphone muted");
      setBarsMode("paused");
    } else {
      setCallStatus("Listening...");
      setBarsMode("listening");
      startListening();
    }
  };

  const hangUp = () => {
    activeRef.current = false;
    recognitionRef.current?.stop();
    cancelSpeech();
    onHangUp();
  };

  const noRecognition = !getRecognitionCtor();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={threadRef}
        className="scroll-soft flex flex-1 flex-col gap-2.5 overflow-y-auto px-3.5 py-4"
      >
        <div className="mx-auto rounded-full bg-line/60 px-3 py-1 text-[11px] text-muted-foreground">
          Today
        </div>

        {noRecognition && (
          <div className="mx-auto max-w-[85%] rounded-xl border border-signal/40 bg-paper-2 px-3 py-2 text-center text-[12px] text-signal">
            This browser does not support the automatic microphone. Try Chrome on your phone.
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex max-w-[85%] flex-col ${m.who === "mine" ? "self-end items-end" : "self-start items-start"}`}
            style={{ animation: "pawol-pop 0.18s ease-out" }}
          >
            <div
              className={`whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-snug ${
                m.who === "mine"
                  ? "rounded-br-md bg-teal text-primary-foreground"
                  : "rounded-bl-md bg-paper-2 text-ink shadow-sm"
              }`}
            >
              {m.text}
            </div>
            {m.correction && (
              <div className="mt-1.5 rounded-xl border-l-[3px] border-amber bg-amber-soft px-3 py-2 text-[12.5px] text-ink-2">
                <b className="font-semibold">Quick fix:</b> {m.correction}
              </div>
            )}
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              {m.who === "theirs" && (
                <button
                  type="button"
                  aria-label="Play the reply"
                  onClick={() => say(m.text)}
                  className="flex size-[22px] items-center justify-center rounded-full bg-teal/12 text-teal"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-3">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </button>
              )}
              <span>
                {m.time}
                {m.who === "mine" ? " ✓✓" : ""}
              </span>
            </div>
          </div>
        ))}

        {interim && (
          <div className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-teal/55 px-3.5 py-2.5 text-[14.5px] italic text-primary-foreground">
            {interim}
          </div>
        )}

        {typing && (
          <div className="flex gap-1 self-start rounded-2xl rounded-bl-md bg-paper-2 px-3.5 py-3 shadow-sm">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-1.5 rounded-full bg-muted-foreground"
                style={{ animation: `pawol-bar 1s ${i * 0.15}s infinite ease-in-out` }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 border-t border-line bg-paper-2 px-4 py-3">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute" : "Mute"}
          className={`flex size-11 items-center justify-center rounded-full border-2 transition-colors ${
            muted ? "border-signal bg-signal text-paper-2" : "border-line bg-paper text-ink-2"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
            <path d="M16 9v3a4 4 0 0 1-8 0V5a4 4 0 0 1 8 0" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            {muted && <line x1="1" y1="1" x2="23" y2="23" />}
          </svg>
        </button>

        <div className="flex flex-1 flex-col items-center gap-1.5">
          <div className="flex h-4 items-end gap-[3px]">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={`w-[3px] rounded-full ${barsMode === "speaking" ? "bg-amber" : "bg-teal"}`}
                style={{
                  height: `${8 + (i % 3) * 4}px`,
                  animation:
                    barsMode === "paused"
                      ? "none"
                      : `pawol-bar ${barsMode === "speaking" ? 0.6 : 0.9}s ${i * 0.1}s infinite ease-in-out`,
                  opacity: barsMode === "paused" ? 0.3 : 1,
                }}
              />
            ))}
          </div>
          <p className="text-center text-[12px] text-muted-foreground">{callStatus}</p>
        </div>

        <button
          type="button"
          onClick={hangUp}
          aria-label="End the conversation"
          className="flex size-11 items-center justify-center rounded-full bg-signal text-paper-2"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 rotate-[135deg]">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
