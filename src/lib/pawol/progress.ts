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

/** Saves a finished text with its score. */
export async function saveCompleted(
  userId: string,
  lang: Lang,
  level: Level,
  index: number,
  score: number,
): Promise<void> {
  await supabase.from("reading_progress").upsert(
    {
      user_id: userId,
      lang,
      level,
      text_index: index,
      score,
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
    preferred_lang: lang,
    preferred_level: level,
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
