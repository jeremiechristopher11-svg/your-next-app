import { categoryRanges, PASS_SCORE, type Lang, type Level } from "@/lib/pawol/data";
import { textKey } from "@/lib/pawol/progress";

interface CoursesScreenProps {
  lang: Lang;
  level: Level;
  scores: Record<string, number>;
  onOpenTexts: () => void;
}

export function CoursesScreen({ lang, level, scores, onOpenTexts }: CoursesScreenProps) {
  const ranges = categoryRanges();
  const passedAt = (i: number) => (scores[textKey(lang, level, i)] ?? 0) >= PASS_SCORE;
  const currentIndex = ranges.findIndex(({ category, start }) =>
    category.items.some((_, k) => !passedAt(start + k)),
  );

  return (
    <div className="scroll-soft flex-1 overflow-y-auto px-5 py-6">
      <h1 className="font-display text-[24px] font-semibold">Your course</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Ten texts per theme. Score {PASS_SCORE}% or more to unlock the next one.
      </p>

      <div className="mt-6 grid gap-3">
        {ranges.map(({ category, start }, i) => {
          const passed = category.items.filter((_, k) => passedAt(start + k)).length;
          const state =
            currentIndex === -1 || i < currentIndex
              ? "done"
              : i === currentIndex
                ? "current"
                : "locked";
          return (
            <div
              key={category.id}
              className={`rounded-2xl border-2 px-4 py-4 ${
                state === "current"
                  ? "border-teal bg-teal-soft"
                  : state === "done"
                    ? "border-line bg-paper-2"
                    : "border-line bg-paper-2 opacity-55"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-[17px] font-semibold">{category.label}</p>
                <span className="text-[12px] font-semibold text-muted-foreground">
                  {passed}/{category.items.length}
                </span>
              </div>
              <p className="mt-1 text-[12.5px] text-muted-foreground">{category.hint}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-teal"
                  style={{ width: `${(passed / category.items.length) * 100}%` }}
                />
              </div>
              {state === "current" && (
                <button
                  type="button"
                  onClick={onOpenTexts}
                  className="mt-3.5 w-full rounded-xl bg-teal px-3 py-2.5 font-display text-[14.5px] font-semibold text-primary-foreground"
                >
                  See my work
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

