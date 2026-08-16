import { workTexts } from "./texts/work";
import { familyTexts } from "./texts/family";
import { marketTexts } from "./texts/market";
import { travelTexts } from "./texts/travel";
import { communityTexts } from "./texts/community";
import { dailyTexts } from "./texts/daily";
import { storyTexts } from "./texts/story";
import type { ReadingText } from "./types";

export type Lang = "en";
export type Level = "beginner" | "intermediate" | "advanced";

export const DEFAULT_LANG: Lang = "en";

export type { ReadingText };


export const LEVELS: { value: Level; label: string; hint: string }[] = [
  { value: "beginner", label: "Beginner", hint: "I am just starting out" },
  { value: "intermediate", label: "Intermediate", hint: "I understand some things" },
  { value: "advanced", label: "Advanced", hint: "I already speak" },
];

export const tutorNames: Record<Lang, string> = {
  en: "Teacher Lila",
};

export const langLabels: Record<Lang, string> = {
  en: "English",
};

export const recogLangMap: Record<Lang, string> = {
  en: "en-US",
};

export const ttsLangMap: Record<Lang, string> = {
  en: "en-US",
};

export const greetings: Record<Lang, string> = {
  en: "Hi! I'm here to help you practice English. Tell me a little about your day — don't worry about mistakes, that's how we learn.",
};

export function speechRate(level: Level | null): number {
  if (level === "beginner") return 0.55;
  if (level === "intermediate") return 0.78;
  if (level === "advanced") return 1;
  return 0.8;
}

export function speechPause(level: Level | null): number {
  if (level === "beginner") return 550;
  if (level === "intermediate") return 220;
  return 80;
}

export interface TextCategory {
  id: string;
  label: string;
  hint: string;
  items: ReadingText[];
}

/** Reading themes, in the order the learner goes through them. */
export const CATEGORIES: TextCategory[] = [
  { id: "work", label: "At work", hint: "Office, manager, clients", items: workTexts },
  { id: "family", label: "Family", hint: "Home and relatives", items: familyTexts },
  { id: "market", label: "At the market", hint: "Buying, prices, sellers", items: marketTexts },
  { id: "travel", label: "Travel", hint: "Bus, airport, directions", items: travelTexts },
  {
    id: "community",
    label: "Around town",
    hint: "Clinic, bank, church, neighbours",
    items: communityTexts,
  },
  { id: "daily", label: "Daily routine", hint: "Your day, week and habits", items: dailyTexts },
  { id: "story", label: "Stories", hint: "Short stories to read out loud", items: storyTexts },
];

/** Flat, ordered list of every text with the theme it belongs to. */
export const ALL_TEXTS: (ReadingText & { categoryId: string })[] = CATEGORIES.flatMap((c) =>
  c.items.map((item) => ({ ...item, categoryId: c.id })),
);

export function getTexts(lang: Lang | null, level: Level | null): ReadingText[] {
  if (!lang || !level) return [];
  return ALL_TEXTS;
}

/** Global index of the first text of each category. */
export function categoryRanges(): { category: TextCategory; start: number }[] {
  let start = 0;
  return CATEGORIES.map((category) => {
    const entry = { category, start };
    start += category.items.length;
    return entry;
  });
}


/** Minimum score required on a text before the next one unlocks. */
export const PASS_SCORE = 80;

export const LEVEL_ORDER: Level[] = ["beginner", "intermediate", "advanced"];

export function levelLabel(level: Level): string {
  return LEVELS.find((l) => l.value === level)?.label ?? level;
}

export function nextLevel(level: Level): Level | null {
  const i = LEVEL_ORDER.indexOf(level);
  return i >= 0 && i < LEVEL_ORDER.length - 1 ? (LEVEL_ORDER[i + 1] as Level) : null;
}
