import { supabase } from "@/integrations/supabase/client";
import type { Lang, Level } from "./data";

export function textKey(lang: Lang, level: Level, index: number): string {
  return `${lang}|${level}|${index}`;
}

/** Loads every text the user has already finished. */
export async function loadCompleted(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from("reading_progress")
    .select("lang, level, text_index")
    .eq("user_id", userId);
  if (error || !data) return [];
  return data.map((row) => `${row.lang}|${row.level}|${row.text_index}`);
}

const LEVEL_VALUES: Level[] = ["beginner", "intermediate", "advanced"];

function safeLevel(level: Level | null): Level | null {
  return level && LEVEL_VALUES.includes(level) ? level : null;
}

/** Saves a finished text with its score. */
export async function saveCompleted(
  userId: string,
  lang: Lang,
  level: Level,
  index: number,
  score: number,
): Promise<void> {
  if (!safeLevel(level)) return;
  if (!Number.isInteger(index) || index < 0 || index > 999) return;
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));

  await supabase.from("reading_progress").upsert(
    {
      user_id: userId,
      lang,
      level,
      text_index: index,
      score: safeScore,
    },
    { onConflict: "user_id,lang,level,text_index" },
  );
}

/** Persists the level the user selected. */
export async function savePreferences(
  userId: string,
  lang: Lang | null,
  level: Level | null,
): Promise<void> {
  await supabase.from("profiles").upsert({
    id: userId,
    preferred_lang: lang === "en" ? lang : null,
    preferred_level: safeLevel(level),
  });
}


export async function loadPreferences(
  userId: string,
): Promise<{ lang: Lang | null; level: Level | null }> {
  const { data } = await supabase
    .from("profiles")
    .select("preferred_lang, preferred_level")
    .eq("id", userId)
    .maybeSingle();
  return {
    lang: (data?.preferred_lang as Lang | null) ?? null,
    level: (data?.preferred_level as Level | null) ?? null,
  };
}

/** Loads every score the user has, keyed by lang|level|index. */
export async function loadScores(userId: string): Promise<Record<string, number>> {
  const { data, error } = await supabase
    .from("reading_progress")
    .select("lang, level, text_index, score")
    .eq("user_id", userId);
  if (error || !data) return {};
  const out: Record<string, number> = {};
  for (const row of data) {
    const key = `${row.lang}|${row.level}|${row.text_index}`;
    const value = row.score ?? 0;
    if (value > (out[key] ?? -1)) out[key] = value;
  }
  return out;
}
