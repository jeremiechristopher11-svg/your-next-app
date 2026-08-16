import type { Lang, Level } from "./data";

const STORAGE_KEY = "pawol.completedTexts.v1";

export function textKey(lang: Lang, level: Level, index: number): string {
  return `${lang}|${level}|${index}`;
}

export function loadCompleted(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function saveCompleted(keys: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
  } catch {
    /* stockage indisponible : la progression reste en mémoire */
  }
}
