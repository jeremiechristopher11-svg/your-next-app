import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { PhoneFrame } from "@/components/pawol/PhoneFrame";
import { TutorHeader } from "@/components/pawol/TutorHeader";
import { BottomNav, type Tab } from "@/components/pawol/BottomNav";
import { OnboardingScreen } from "@/components/pawol/OnboardingScreen";
import { PracticeScreen, type PracticeMode } from "@/components/pawol/PracticeScreen";
import { CoursesScreen } from "@/components/pawol/CoursesScreen";
import { StatsScreen } from "@/components/pawol/StatsScreen";
import { ProfileScreen } from "@/components/pawol/ProfileScreen";
import { CallScreen } from "@/components/pawol/CallScreen";
import { PeerCallScreen } from "@/components/pawol/PeerCallScreen";

import { TextListScreen } from "@/components/pawol/TextListScreen";
import { ReadingScreen } from "@/components/pawol/ReadingScreen";
import {
  DEFAULT_LANG,
  getTexts,
  LEVELS,
  nextLevel,
  PASS_SCORE,
  type Level,
} from "@/lib/pawol/data";
import { loadScores, saveCompleted, savePreferences, textKey } from "@/lib/pawol/progress";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const title = "PaWòl — Practice speaking English out loud";
const description =
  "Talk with an AI English teacher, read texts out loud and level up when you score 80%. Your progress is saved to your account.";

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

type Overlay = "none" | "call" | "peer" | "textList" | "reading";

function PawolApp() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const lang = DEFAULT_LANG;
  const [level, setLevel] = useState<Level | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("practice");
  const [overlay, setOverlay] = useState<Overlay>("none");
  const [readingIndex, setReadingIndex] = useState(0);
  const [readingKey, setReadingKey] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [callStatus, setCallStatus] = useState("Online");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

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
    const first = clean(meta?.first_name) ?? clean(full.split(/\s+/)[0]);
    const last = clean(meta?.last_name) ?? clean(full.split(/\s+/).slice(1).join(" "));
    const displayName = clean(full) ?? clean([first, last].filter(Boolean).join(" "));

    void supabase.from("profiles").upsert({
      id: user.id,
      ...(first ? { first_name: first } : {}),
      ...(last ? { last_name: last } : {}),
      ...(displayName ? { display_name: displayName } : {}),
    });

    void loadScores(user.id).then(setScores);
    void supabase
      .from("profiles")
      .select("first_name, last_name, preferred_level")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        const savedLevel = data?.preferred_level as Level | null;
        if (savedLevel && LEVELS.some((l) => l.value === savedLevel)) setLevel(savedLevel);
        setFirstName(data?.first_name ?? first ?? "");
        setLastName(data?.last_name ?? last ?? "");
        setReady(true);
      });
  }, [user]);

  const handleStatus = useCallback((s: string) => setCallStatus(s), []);

  const confirmLevel = (value: Level) => {
    setLevel(value);
    if (user) void savePreferences(user.id, lang, value);
  };

  const markCompleted = (score: number) => {
    if (!level || !user) return;
    const key = textKey(lang, level, readingIndex);
    const safe = Math.max(0, Math.min(100, Math.round(score)));
    setScores((prev) => {
      const next = { ...prev, [key]: Math.max(prev[key] ?? 0, safe) };
      const list = getTexts(lang, level);
      const allPassed =
        list.length > 0 &&
        list.every((_, i) => (next[textKey(lang, level, i)] ?? 0) >= PASS_SCORE);
      if (allPassed) {
        const up = nextLevel(level);
        if (up) {
          setLevel(up);
          void savePreferences(user.id, lang, up);
        }
      }
      return next;
    });
    void saveCompleted(user.id, lang, level, readingIndex, safe);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    void navigate({ to: "/auth" });
  };

  if (loading || !user || !ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ink">
        <p className="font-display text-[18px] text-paper-2">PaWòl</p>
      </div>
    );
  }

  if (!level) {
    return (
      <PhoneFrame>
        <OnboardingScreen firstName={firstName} onConfirm={confirmLevel} />
      </PhoneFrame>
    );
  }

  const list = getTexts(lang, level);
  const currentText = list[readingIndex];
  const passedCount = list.filter((_, i) => (scores[textKey(lang, level, i)] ?? 0) >= PASS_SCORE).length;

  const openMode = (mode: PracticeMode) => {
    setOverlay(mode === "call" ? "call" : mode === "peer" ? "peer" : "textList");
  };

  if (overlay === "peer") {
    return (
      <PhoneFrame>
        <TutorHeader
          status={callStatus}
          onBack={() => {
            setCallStatus("Online");
            setOverlay("none");
          }}
        />
        <PeerCallScreen
          myName={firstName || "Partner"}
          onStatusChange={handleStatus}
          onHangUp={() => {
            setCallStatus("Online");
            setOverlay("none");
          }}
        />
      </PhoneFrame>
    );
  }


  if (overlay === "call") {
    return (
      <PhoneFrame>
        <TutorHeader
          status={callStatus}
          onBack={() => {
            setCallStatus("Online");
            setOverlay("none");
          }}
        />
        <CallScreen
          lang={lang}
          level={level}
          onStatusChange={handleStatus}
          onHangUp={() => {
            setCallStatus("Online");
            setOverlay("none");
          }}
        />
      </PhoneFrame>
    );
  }

  if (overlay === "textList") {
    return (
      <PhoneFrame>
        <TextListScreen
          lang={lang}
          level={level}
          scores={scores}
          onBack={() => setOverlay("none")}
          onOpen={(i) => {
            setReadingIndex(i);
            setReadingKey((k) => k + 1);
            setOverlay("reading");
          }}
        />
      </PhoneFrame>
    );
  }

  if (overlay === "reading" && currentText) {
    return (
      <PhoneFrame>
        <ReadingScreen
          key={readingKey}
          lang={lang}
          level={level}
          item={currentText}
          onBack={() => setOverlay("textList")}
          onRetry={() => setReadingKey((k) => k + 1)}
          onFinished={markCompleted}
        />
      </PhoneFrame>
    );
  }

  return (
    <PhoneFrame footer={<BottomNav active={tab} onChange={setTab} />}>
      {tab === "practice" && (
        <PracticeScreen
          firstName={firstName}
          level={level}
          done={passedCount}
          total={list.length}
          onOpen={openMode}
        />
      )}
      {tab === "courses" && (
        <CoursesScreen
          lang={lang}
          level={level}
          scores={scores}
          onOpenTexts={() => setOverlay("textList")}
        />
      )}
      {tab === "stats" && <StatsScreen lang={lang} level={level} scores={scores} />}
      {tab === "profile" && (
        <ProfileScreen
          firstName={firstName}
          lastName={lastName}
          email={user.email ?? ""}
          level={level}
          onSignOut={signOut}
        />
      )}
    </PhoneFrame>
  );
}
