import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { PhoneFrame } from "@/components/pawol/PhoneFrame";
import { SetupScreen } from "@/components/pawol/SetupScreen";
import { CallScreen } from "@/components/pawol/CallScreen";
import { TextListScreen } from "@/components/pawol/TextListScreen";
import { ReadingScreen } from "@/components/pawol/ReadingScreen";
import { getTexts, type Lang, type Level } from "@/lib/pawol/data";
import {
  loadCompleted,
  loadPreferences,
  saveCompleted,
  savePreferences,
  textKey,
} from "@/lib/pawol/progress";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const title = "PaWòl — Pratike anglè, fransè ak kreyòl ou";
const description =
  "Pale ak yon pwofesè IA nan telefòn ou epi li tèks byen fò ak deteksyon pwononsyasyon. Kreye kont ou pou kenbe pwogrè w.";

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
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const [lang, setLang] = useState<Lang | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [screen, setScreen] = useState<Screen>("setup");
  const [readingIndex, setReadingIndex] = useState(0);
  const [readingKey, setReadingKey] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [callStatus, setCallStatus] = useState("Sou entènèt");

  useEffect(() => {
    if (!loading && !user) void navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    const meta = user.user_metadata as { display_name?: string; full_name?: string } | undefined;
    void supabase.from("profiles").upsert({
      id: user.id,
      display_name: meta?.display_name ?? meta?.full_name ?? null,
    });
    void loadCompleted(user.id).then(setCompleted);
    void loadPreferences(user.id).then((prefs) => {
      if (prefs.lang) setLang(prefs.lang);
      if (prefs.level) setLevel(prefs.level);
    });
  }, [user]);

  const handleStatus = useCallback((s: string) => setCallStatus(s), []);

  const chooseLang = (value: Lang) => {
    setLang(value);
    if (user) void savePreferences(user.id, value, level);
  };

  const chooseLevel = (value: Level) => {
    setLevel(value);
    if (user) void savePreferences(user.id, lang, value);
  };

  const markCompleted = (score: number) => {
    if (!lang || !level || !user) return;
    const key = textKey(lang, level, readingIndex);
    setCompleted((prev) => (prev.includes(key) ? prev : [...prev, key]));
    void saveCompleted(user.id, lang, level, readingIndex, score);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    void navigate({ to: "/auth" });
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ink">
        <p className="font-display text-[18px] text-paper-2">PaWòl</p>
      </div>
    );
  }

  const headerStatus = screen === "call" ? callStatus : "Sou entènèt";
  const list = getTexts(lang, level);
  const currentText = list[readingIndex];

  return (
    <PhoneFrame
      lang={lang}
      status={headerStatus}
      onSelectLang={screen === "setup" ? chooseLang : undefined}
    >
      {screen === "setup" && (
        <SetupScreen
          lang={lang}
          level={level}
          onLang={chooseLang}
          onLevel={chooseLevel}
          onStartCall={() => setScreen("call")}
          onStartReading={() => setScreen("textList")}
          onSignOut={signOut}
          userLabel={user.email ?? ""}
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
