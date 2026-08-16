export type WordStatus = "pending" | "correct" | "mispronounced" | "missed";

export function normalizeWord(w: string): string {
  return (w || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const width = n + 1;
  const d = new Uint32Array((m + 1) * width);
  for (let i = 0; i <= m; i++) d[i * width] = i;
  for (let j = 0; j <= n; j++) d[j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      d[i * width + j] = Math.min(
        (d[(i - 1) * width + j] ?? 0) + 1,
        (d[i * width + j - 1] ?? 0) + 1,
        (d[(i - 1) * width + j - 1] ?? 0) + cost,
      );
    }
  }
  return d[m * width + n] ?? 0;
}

export interface ReadingAlignment {
  statuses: WordStatus[];
  /** What the microphone actually heard for each target word (null when unknown). */
  heard: (string | null)[];
}

function wordsAreClose(target: string, recognized: string): boolean {
  if (target === recognized) return true;
  return (
    target.length > 2 &&
    levenshtein(target, recognized) <= Math.max(1, Math.floor(target.length * 0.28))
  );
}

/**
 * Aligns recognized speech conservatively. A word is never advanced merely
 * because it is near the current position: the microphone must have supplied
 * a matching word. Pending gaps stay pending while the learner is reading.
 */
export function alignReading(targetWords: string[], transcript: string): ReadingAlignment {
  const recognized = transcript.split(/\s+/).filter(Boolean);
  const statuses: WordStatus[] = targetWords.map(() => "pending");
  const heard: (string | null)[] = targetWords.map(() => null);
  let tPos = 0;

  for (const rw of recognized) {
    const nrw = normalizeWord(rw);
    if (!nrw) continue;
    let found = -1;
    // A small look-ahead tolerates an omitted filler word without jumping to
    // a repeated word much farther ahead in the text.
    const windowEnd = Math.min(tPos + 4, targetWords.length);
    for (let i = tPos; i < windowEnd; i++) {
      if (normalizeWord(targetWords[i] ?? "") === nrw) {
        found = i;
        statuses[i] = "correct";
        break;
      }
    }
    if (found === -1) {
      for (let i = tPos; i < windowEnd; i++) {
        const ntw = normalizeWord(targetWords[i] ?? "");
        if (wordsAreClose(ntw, nrw)) {
          found = i;
          statuses[i] = "mispronounced";
          break;
        }
      }
    }
    if (found !== -1) {
      heard[found] = rw;
      tPos = found + 1;
    }
  }
  return { statuses, heard };
}

/**
 * Produces the final result after recognition has stopped. Browsers commonly
 * omit short connecting words ("a", "to", "on", "the") even when spoken.
 * Only infer a tiny gap when it is surrounded by words the microphone did
 * recognize; all other unrecognized words remain genuine misses.
 */
export function finalizeReadingAlignment(
  targetWords: string[],
  alignment: ReadingAlignment,
): ReadingAlignment {
  const statuses = [...alignment.statuses];
  const heard = [...alignment.heard];
  const matched = statuses
    .map((status, index) => (status === "pending" ? -1 : index))
    .filter((index) => index >= 0);

  for (let i = 1; i < matched.length; i++) {
    const previous = matched[i - 1] ?? -1;
    const next = matched[i] ?? targetWords.length;
    const gap = next - previous - 1;
    if (gap < 1 || gap > 2) continue;

    for (let index = previous + 1; index < next; index++) {
      const normalized = normalizeWord(targetWords[index] ?? "");
      if (normalized.length <= 4) statuses[index] = "correct";
    }
  }

  return {
    statuses: statuses.map((status) => (status === "pending" ? "missed" : status)),
    heard,
  };
}

export function computeScore(statuses: WordStatus[]): number {
  const total = statuses.length || 1;
  const correct = statuses.filter((s) => s === "correct").length;
  const partial = statuses.filter((s) => s === "mispronounced").length;
  return Math.round(((correct + partial * 0.5) / total) * 100);
}

export function scoreComment(score: number): string {
  if (score >= 85) return "Excellent! Your pronunciation is clear.";
  if (score >= 60) return "Well done, keep practicing every day.";
  return "Keep going, you improve every time.";
}
