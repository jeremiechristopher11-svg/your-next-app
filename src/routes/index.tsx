import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { PhoneFrame } from "@/components/pawol/PhoneFrame";
import { SetupScreen } from "@/components/pawol/SetupScreen";
import { CallScreen } from "@/components/pawol/CallScreen";
import { TextListScreen } from "@/components/pawol/TextListScreen";
import { ReadingScreen } from "@/components/pawol/ReadingScreen";
import { getTexts, type Lang, type Level } from "@/lib/pawol/data";
import { loadCompleted, saveCompleted, textKey } from "@/lib/pawol/progress";

const title = "PaWòl — Pratike anglè, fransè ak kreyòl ou";
const description =
  "Pale ak yon pwofesè IA nan telefòn ou epi li tèks byen fò ak deteksyon pwononsyasyon. Gratis nèt, san kont.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#16213E" },
    ],
    links: [
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  component: PawolApp,
});

type Screen = "setup" | "call" | "textList" | "reading";

function PawolApp() {
  const [lang, setLang] = useState<Lang | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [screen, setScreen] = useState<Screen>("setup");
  const [readingIndex, setReadingIndex] = useState(0);
  const [readingKey, setReadingKey] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [callStatus, setCallStatus] = useState("Sou entènèt");

  useEffect(() => {
    setCompleted(loadCompleted());
  }, []);

  const handleStatus = useCallback((s: string) => setCallStatus(s), []);

  const markCompleted = () => {
    if (!lang || !level) return;
    const key = textKey(lang, level, readingIndex);
    setCompleted((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      saveCompleted(next);
      return next;
    });
  };

  const headerStatus = screen === "call" ? callStatus : "Sou entènèt";
  const list = getTexts(lang, level);
  const currentText = list[readingIndex];

  return (
    <PhoneFrame
      lang={lang}
      status={headerStatus}
      onSelectLang={screen === "setup" ? setLang : undefined}
    >
      {screen === "setup" && (
        <SetupScreen
          lang={lang}
          level={level}
          onLang={setLang}
          onLevel={setLevel}
          onStartCall={() => setScreen("call")}
          onStartReading={() => setScreen("textList")}
        />
      )}

      {screen === "call" && lang && level && (
        <CallScreen
          lang={lang}
          level={level}
          onStatusChange={handleStatus}
          onHangUp={() => {
            setCallStatus("Sou entènèt");
            setScreen("setup");
          }}
        />
      )}

      {screen === "textList" && lang && level && (
        <TextListScreen
          lang={lang}
          level={level}
          completed={completed}
          onBack={() => setScreen("setup")}
          onOpen={(i) => {
            setReadingIndex(i);
            setReadingKey((k) => k + 1);
            setScreen("reading");
          }}
        />
      )}

      {screen === "reading" && lang && level && currentText && (
        <ReadingScreen
          key={readingKey}
          lang={lang}
          level={level}
          item={currentText}
          onBack={() => setScreen("textList")}
          onRetry={() => setReadingKey((k) => k + 1)}
          onFinished={markCompleted}
        />
      )}
    </PhoneFrame>
  );
}
