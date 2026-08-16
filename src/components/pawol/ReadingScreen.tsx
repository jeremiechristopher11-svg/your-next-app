import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  recogLangMap,
  tutorNames,
  type Lang,
  type Level,
  type ReadingText,
} from "@/lib/pawol/data";
import {
  alignReading,
  computeScore,
  finalizeReadingAlignment,
  scoreComment,
  type WordStatus,
} from "@/lib/pawol/scoring";
import {
  cancelSpeech,
  createRecognition,
  speakWord,
  type SpeechRecognitionLike,
} from "@/lib/pawol/speech";

interface ReadingScreenProps {
  lang: Lang;
  level: Level;
  item: ReadingText;
  onBack: () => void;
  onRetry: () => void;
  onFinished: (score: number) => void;
}

export function ReadingScreen({
  lang,
  level,
  item,
  onBack,
  onRetry,
  onFinished,
}: ReadingScreenProps) {
  const words = useMemo(() => item.text.split(/\s+/).filter(Boolean), [item.text]);
  const [statuses, setStatuses] = useState<WordStatus[]>(() => words.map(() => "pending"));
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState("Tap the mic to start reading");
  const [result, setResult] = useState<{ score: number; comment: string } | null>(null);
  const [showMistakes, setShowMistakes] = useState(true);
  const [heard, setHeard] = useState<(string | null)[]>(() => words.map(() => null));
  const [finishing, setFinishing] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef("");
  const listeningRef = useRef(false);
  const alignRef = useRef<{ statuses: WordStatus[]; heard: (string | null)[] }>({
    statuses: words.map(() => "pending"),
    heard: words.map(() => null),
  });
  const finishTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const rec = createRecognition(recogLangMap[lang]);
    recognitionRef.current = rec;
    if (rec) {
      rec.onresult = (event) => {
        let final = "";
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const r = event.results[i];
          const text = r?.[0]?.transcript ?? "";
          if (r?.isFinal) final += `${text} `;
          else interim += `${text} `;
        }
        if (final) transcriptRef.current += final;
        // Interim results are aligned too, so the highlight follows the reader live.
        const aligned = alignReading(words, `${transcriptRef.current} ${interim}`);
        alignRef.current = aligned;
        setStatuses(aligned.statuses);
        setHeard(aligned.heard);
      };

      rec.onend = () => {
        if (listeningRef.current) {
          window.setTimeout(() => {
            try {
              rec.start();
            } catch {
              /* déjà démarré */
            }
          }, 200);
        }
      };
      rec.onerror = (e) => {
        if (e.error === "no-speech" || e.error === "aborted") return;
        setStatus("Microphone issue, please try again");
      };
    }
    return () => {
      listeningRef.current = false;
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
      if (rec) {
        rec.onresult = null;
        rec.onend = null;
        rec.onerror = null;
        rec.abort();
      }
      cancelSpeech();
    };
  }, [lang, words]);

  const toggleMic = useCallback(() => {
    const rec = recognitionRef.current;
    if (!rec) {
      setStatus("Speech recognition is not available in this browser");
      return;
    }
    if (listeningRef.current) {
      listeningRef.current = false;
      setListening(false);
      rec.stop();
      setStatus("Paused. Tap again to continue");
    } else {
      listeningRef.current = true;
      setListening(true);
      rec.lang = recogLangMap[lang];
      try {
        rec.start();
      } catch {
        /* déjà démarré */
      }
      setStatus("Listening to you read...");
    }
  }, [lang]);

  const finishReading = () => {
    if (finishing) return;
    listeningRef.current = false;
    setListening(false);
    setFinishing(true);
    // stop() lets the engine flush the last words it is still processing.
    recognitionRef.current?.stop();
    setStatus("Finishing... waiting for your last words");
    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    finishTimerRef.current = window.setTimeout(() => {
      const finalAlignment = finalizeReadingAlignment(words, alignRef.current);
      setStatuses(finalAlignment.statuses);
      setHeard(finalAlignment.heard);
      const score = computeScore(finalAlignment.statuses);
      setResult({ score, comment: scoreComment(score) });
      setFinishing(false);
      onFinished(score);
    }, 1400);
  };

  const readCount = statuses.filter((s) => s !== "pending").length;
  const progress = words.length ? (readCount / words.length) * 100 : 0;
  const teacherFirstName = tutorNames[lang].split(" ").slice(-1)[0];
  const problems = statuses
    .map((s, i) => ({ s, w: words[i] ?? "", said: heard[i] ?? null }))
    .filter((x) => x.s === "mispronounced" || x.s === "missed");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-line bg-paper-2 px-3 py-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex size-8 items-center justify-center rounded-full text-ink-2 hover:bg-line/50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="size-5"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h2 className="font-display text-[16px] font-semibold">{item.title}</h2>
      </div>

      <div className="h-1 w-full bg-line">
        <div className="h-full bg-teal transition-all" style={{ width: `${progress}%` }} />
      </div>

      <div className="scroll-soft flex-1 overflow-y-auto px-4 py-4">
        <p className="font-display text-[19px] leading-[1.75]">
          {words.map((w, i) => (
            <span
              key={`${w}-${i}`}
              className={statuses[i] !== "pending" ? "text-signal" : "text-ink"}
            >
              {w}{" "}
            </span>
          ))}
        </p>

        {result && (
          <div
            className="mt-5 rounded-2xl border-2 border-amber bg-paper-2 px-4 py-5 text-center"
            style={{ animation: "pawol-pop 0.2s ease-out" }}
          >
            <p className="text-[12px] uppercase tracking-wide text-muted-foreground">
              {teacherFirstName} scored your reading
            </p>
            <p className="mt-1 font-display text-[46px] font-semibold leading-none text-teal">
              {result.score}
              <span className="text-[18px] text-muted-foreground">/100</span>
            </p>
            <p className="mt-2 text-[13.5px] text-ink-2">{result.comment}</p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={() => setShowMistakes((v) => !v)}
                className="rounded-xl bg-ink px-3 py-2.5 text-[14px] font-semibold text-paper-2"
              >
                {showMistakes ? "Hide your mistakes" : `See your mistakes (${problems.length})`}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onRetry}
                  className="rounded-xl border-2 border-teal px-3 py-2.5 text-[14px] font-semibold text-teal-dark"
                >
                  Try again
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="rounded-xl border-2 border-amber bg-amber-soft px-3 py-2.5 text-[14px] font-semibold text-ink"
                >
                  Other texts
                </button>
              </div>
            </div>
          </div>
        )}

        {result && showMistakes && (
          <div className="mt-3 rounded-2xl border border-line bg-paper-2 px-4 py-4">
            {problems.length === 0 ? (
              <p className="text-center text-[13.5px] text-teal-dark">
                Great job! You read the whole text well.
              </p>
            ) : (
              <>
                <h3 className="font-display text-[15px] font-semibold">Words to practice</h3>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  Listen to the correct pronunciation, then say it again.
                </p>
                <div className="mt-2.5 grid gap-2">
                  {problems.map((p, i) => (
                    <div
                      key={`${p.w}-${i}`}
                      className="rounded-xl border border-line bg-paper px-3 py-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-[16px] font-semibold text-ink">
                              {p.w}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10.5px] ${
                                p.s === "mispronounced"
                                  ? "bg-amber-soft text-amber-dark"
                                  : "bg-signal/12 text-signal"
                              }`}
                            >
                              {p.s === "mispronounced" ? "mispronounced" : "not read"}
                            </span>
                          </div>
                          <p className="mt-1 text-[12.5px] text-ink-2">
                            {p.s === "mispronounced" ? (
                              <>
                                You said:{" "}
                                <span className="font-semibold text-signal">
                                  {p.said ?? "something else"}
                                </span>{" "}
                                — correct word:{" "}
                                <span className="font-semibold text-teal-dark">{p.w}</span>
                              </>
                            ) : (
                              <>The microphone did not hear this word.</>
                            )}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={`Play the word ${p.w}`}
                            onClick={() => speakWord(p.w, lang, level)}
                            className="flex size-8 items-center justify-center rounded-full bg-teal/12 text-teal"
                          >
                            <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            aria-label={`Play the word ${p.w} slowly`}
                            onClick={() => speakWord(p.w, lang, level, true)}
                            className="rounded-full bg-amber-soft px-2.5 py-1.5 text-[11px] font-semibold text-amber-dark"
                          >
                            Slow
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {!result && (
        <div className="flex items-center gap-3 border-t border-line bg-paper-2 px-4 py-3">
          <button
            type="button"
            onClick={finishReading}
            disabled={finishing}
            aria-label="Finish reading"
            className="rounded-full border-2 border-line bg-paper px-3.5 py-2.5 text-[13px] font-semibold text-ink-2 disabled:cursor-wait disabled:opacity-60"
          >
            {finishing ? "Checking..." : "I'm done"}
          </button>
          <div className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex h-4 items-end gap-[3px]">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="w-[3px] rounded-full bg-teal"
                  style={{
                    height: `${8 + (i % 3) * 4}px`,
                    animation: listening
                      ? `pawol-bar 0.9s ${i * 0.1}s infinite ease-in-out`
                      : "none",
                    opacity: listening ? 1 : 0.3,
                  }}
                />
              ))}
            </div>
            <p className="text-center text-[12px] text-muted-foreground">{status}</p>
          </div>
          <button
            type="button"
            onClick={toggleMic}
            aria-label={listening ? "Stop reading" : "Start reading"}
            className={`flex size-11 items-center justify-center rounded-full ${
              listening ? "bg-signal text-paper-2" : "bg-teal text-primary-foreground"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="size-5"
            >
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
