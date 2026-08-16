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

/** Aligns the recognized transcript against the target text, word by word. */
export function alignReading(targetWords: string[], transcript: string): ReadingAlignment {
  const recognized = transcript.split(/\s+/).filter(Boolean);
  const statuses: WordStatus[] = targetWords.map(() => "pending");
  const heard: (string | null)[] = targetWords.map(() => null);
  let tPos = 0;

  for (const rw of recognized) {
    const nrw = normalizeWord(rw);
    if (!nrw) continue;
    let found = -1;
    // Wide window: recognition often lags or merges words when reading fast.
    const windowEnd = Math.min(tPos + 10, targetWords.length);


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
        if (ntw.length > 2 && levenshtein(ntw, nrw) <= Math.max(1, Math.floor(ntw.length * 0.34))) {
          found = i;
          statuses[i] = "mispronounced";
          break;
        }
      }
    }
    if (found !== -1) {
      heard[found] = rw;
      for (let i = tPos; i < found; i++) {
        if (statuses[i] === "pending") statuses[i] = "missed";
      }
      tPos = found + 1;
    }
  }
  return { statuses, heard };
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
