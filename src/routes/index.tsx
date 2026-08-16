import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { PhoneFrame } from "@/components/pawol/PhoneFrame";
import { SetupScreen } from "@/components/pawol/SetupScreen";
import { CallScreen } from "@/components/pawol/CallScreen";
import { TextListScreen } from "@/components/pawol/TextListScreen";
import { ReadingScreen } from "@/components/pawol/ReadingScreen";
import { DEFAULT_LANG, getTexts, LEVELS, type Level } from "@/lib/pawol/data";
import {
  loadCompleted,
  loadPreferences,
  saveCompleted,
  savePreferences,
  textKey,
} from "@/lib/pawol/progress";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const title = "PaWòl — Practice speaking English out loud";
const description =
  "Talk with an AI English teacher on your phone and read texts out loud with pronunciation feedback. Create an account to keep your progress.";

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

  const lang = DEFAULT_LANG;
  const [level, setLevel] = useState<Level | null>(null);
  const [screen, setScreen] = useState<Screen>("setup");
  const [readingIndex, setReadingIndex] = useState(0);
  const [readingKey, setReadingKey] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [callStatus, setCallStatus] = useState("Online");

  useEffect(() => {
    if (!loading && !user) void navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    const meta = user.user_metadata as
      | { first_name?: string; last_name?: string; display_name?: string; full_name?: string; name?: string }
      | undefined;
    const clean = (v?: string) => {
      const t = (v ?? "").trim().slice(0, 60);
      return t.length >= 2 ? t : null;
    };
    const full = (meta?.display_name ?? meta?.full_name ?? meta?.name ?? "").trim();
    const firstName = clean(meta?.first_name) ?? clean(full.split(/\s+/)[0]);
    const lastName =
      clean(meta?.last_name) ?? clean(full.split(/\s+/).slice(1).join(" "));
    const displayName = clean(full) ?? clean([firstName, lastName].filter(Boolean).join(" "));

    // Never overwrite existing values with null: only send the fields we actually have.
    void supabase.from("profiles").upsert({
      id: user.id,
      ...(firstName ? { first_name: firstName } : {}),
      ...(lastName ? { last_name: lastName } : {}),
      ...(displayName ? { display_name: displayName } : {}),
    });
    void loadCompleted(user.id).then(setCompleted);
    void loadPreferences(user.id).then((prefs) => {
      if (prefs.level && LEVELS.some((l) => l.value === prefs.level)) setLevel(prefs.level);
    });
  }, [user]);

  const handleStatus = useCallback((s: string) => setCallStatus(s), []);

  const chooseLevel = (value: Level) => {
    setLevel(value);
    if (user) void savePreferences(user.id, lang, value);
  };

  const markCompleted = (score: number) => {
    if (!level || !user) return;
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

  const headerStatus = screen === "call" ? callStatus : "Online";
  const list = getTexts(lang, level);
  const currentText = list[readingIndex];

  return (
    <PhoneFrame status={headerStatus}>
      {screen === "setup" && (
        <SetupScreen
          level={level}
          onLevel={chooseLevel}
          onStartCall={() => setScreen("call")}
          onStartReading={() => setScreen("textList")}
          onSignOut={signOut}
          userLabel={user.email ?? ""}
        />
      )}

      {screen === "call" && level && (
        <CallScreen
          lang={lang}
          level={level}
          onStatusChange={handleStatus}
          onHangUp={() => {
            setCallStatus("Online");
            setScreen("setup");
          }}
        />
      )}

      {screen === "textList" && level && (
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

      {screen === "reading" && level && currentText && (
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
