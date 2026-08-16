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

export const texts: Record<Lang, Record<Level, ReadingText[]>> = {
  en: {
    beginner: [
      {
        title: "My family",
        text: "My name is Marie. I live in Port au Prince. I like to read books and drink coffee in the morning. My family is very important to me.",
      },
      {
        title: "My daily routine",
        text: "Every morning I drink coffee and eat bread. I walk to work because I do not have a car. In the evening, I study English with my phone.",
      },
      {
        title: "At the market",
        text: "On Saturday I go to the market with my sister. We buy rice, beans, mangoes and fresh fish. The market is loud but I like the colors.",
      },
    ],
    intermediate: [
      {
        title: "Learning a language",
        text: "Learning a new language takes patience and daily practice. Every mistake you make is a step closer to fluency. I try to speak English every day, even if it feels difficult at first.",
      },
      {
        title: "Traveling in Haiti",
        text: "Haiti has a rich history full of courage and culture. When I travel around the country, I meet people who work hard every single day to build a better future.",
      },
      {
        title: "A job interview",
        text: "Good morning, thank you for meeting me today. I have three years of experience in customer service, and I enjoy solving problems for people who need help.",
      },
    ],
    advanced: [
      {
        title: "Haitian resilience",
        text: "Despite the challenges we face, resilience defines the Haitian spirit. Communities continue to rebuild, innovate, and support one another through unwavering solidarity and hope for a brighter future.",
      },
      {
        title: "Economic development",
        text: "Economic development in Haiti depends heavily on education, infrastructure, and access to capital. Entrepreneurs who understand these challenges are best positioned to create lasting, sustainable impact within their communities.",
      },
      {
        title: "Technology and education",
        text: "Affordable mobile technology has quietly transformed how young people learn languages, allowing thousands of students to practice speaking daily without ever entering a traditional classroom.",
      },
    ],
  },
};

export function getTexts(lang: Lang | null, level: Level | null): ReadingText[] {
  if (!lang || !level) return [];
  return texts[lang][level] ?? [];
}

/** Minimum score required on a text before the next one unlocks. */
export const PASS_SCORE = 95;

export const LEVEL_ORDER: Level[] = ["beginner", "intermediate", "advanced"];

export function levelLabel(level: Level): string {
  return LEVELS.find((l) => l.value === level)?.label ?? level;
}

export function nextLevel(level: Level): Level | null {
  const i = LEVEL_ORDER.indexOf(level);
  return i >= 0 && i < LEVEL_ORDER.length - 1 ? (LEVEL_ORDER[i + 1] as Level) : null;
}
