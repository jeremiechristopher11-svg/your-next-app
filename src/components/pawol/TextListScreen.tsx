import { categoryRanges, getTexts, PASS_SCORE, type Lang, type Level } from "@/lib/pawol/data";
import { textKey } from "@/lib/pawol/progress";

interface TextListScreenProps {
  lang: Lang;
  level: Level;
  scores: Record<string, number>;
  onBack: () => void;
  onOpen: (index: number) => void;
}

export function TextListScreen({ lang, level, scores, onBack, onOpen }: TextListScreenProps) {
  const list = getTexts(lang, level);
  const scoreOf = (i: number) => scores[textKey(lang, level, i)] ?? null;
  const passed = (i: number) => (scoreOf(i) ?? 0) >= PASS_SCORE;
  const passedCount = list.filter((_, i) => passed(i)).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-line bg-paper-2 px-3 py-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex size-8 items-center justify-center rounded-full text-ink-2 hover:bg-line/50"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h2 className="font-display text-[16px] font-semibold">Your reading work</h2>
        <span className="ml-auto rounded-full bg-teal-soft px-2.5 py-1 text-[11.5px] font-semibold text-teal-dark">
          {passedCount}/{list.length}
        </span>
      </div>

      <div className="scroll-soft flex-1 overflow-y-auto px-4 py-4">
        <p className="mb-3 text-[12.5px] text-muted-foreground">
          Score {PASS_SCORE}% or more on a text to unlock the next one. Pass them all and you move up
          a level.
        </p>
        {list.length === 0 ? (
          <p className="text-sm text-muted-foreground">No texts yet for this level.</p>
        ) : (
          <div className="grid gap-5">
            {categoryRanges().map(({ category, start }) => {
              const catPassed = category.items.filter((_, k) => passed(start + k)).length;
              return (
                <section key={category.id}>
                  <div className="mb-2 flex items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-display text-[15px] font-semibold">{category.label}</h3>
                      <p className="text-[11.5px] text-muted-foreground">{category.hint}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-teal-soft px-2 py-0.5 text-[11px] font-semibold text-teal-dark">
                      {catPassed}/{category.items.length}
                    </span>
                  </div>
                  <div className="grid gap-2.5">
                    {category.items.map((item, k) => {
                      const i = start + k;
                      const unlocked = i === 0 || passed(i - 1);
                      const score = scoreOf(i);
                      return (
                        <button
                          key={item.title}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => onOpen(i)}
                          className={`rounded-2xl border-2 px-3.5 py-3 text-left transition-colors ${
                            !unlocked
                              ? "cursor-not-allowed border-line bg-paper-2 opacity-45"
                              : passed(i)
                                ? "border-teal bg-teal-soft"
                                : "border-line bg-paper-2 hover:border-teal/60"
                          }`}
                        >
                          <span className="flex items-center gap-1.5 font-display text-[15px] font-semibold">
                            {!unlocked && (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-3.5">
                                <rect x="3" y="11" width="18" height="10" rx="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                            )}
                            {passed(i) && <span className="text-teal">✓</span>}
                            <span className="truncate">{item.title}</span>
                            {score !== null && (
                              <span
                                className={`ml-auto shrink-0 text-[12.5px] font-semibold ${
                                  passed(i) ? "text-teal" : "text-signal"
                                }`}
                              >
                                {score}%
                              </span>
                            )}
                          </span>
                          <span className="mt-1 block text-[12px] text-muted-foreground">
                            {!unlocked
                              ? `Reach ${PASS_SCORE}% on the previous text first`
                              : passed(i)
                                ? "Passed — you can read it again anytime"
                                : `${item.text.slice(0, 46)}...`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
