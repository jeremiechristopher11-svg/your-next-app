import { getTexts, type Lang, type Level } from "@/lib/pawol/data";
import { textKey } from "@/lib/pawol/progress";

interface TextListScreenProps {
  lang: Lang;
  level: Level;
  completed: string[];
  onBack: () => void;
  onOpen: (index: number) => void;
}

export function TextListScreen({ lang, level, completed, onBack, onOpen }: TextListScreenProps) {
  const list = getTexts(lang, level);
  const done = (i: number) => completed.includes(textKey(lang, level, i));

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
        <h2 className="font-display text-[16px] font-semibold">Choose a text</h2>
      </div>

      <div className="scroll-soft flex-1 overflow-y-auto px-4 py-4">
        {list.length === 0 ? (
          <p className="text-sm text-muted-foreground">No texts yet for this level.</p>
        ) : (
          <div className="grid gap-2.5">
            {list.map((item, i) => {
              const unlocked = i === 0 || done(i - 1);
              return (
                <button
                  key={item.title}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onOpen(i)}
                  className={`rounded-xl border-2 px-3.5 py-3 text-left transition-colors ${
                    unlocked
                      ? "border-line bg-paper-2 hover:border-teal/60"
                      : "cursor-not-allowed border-line bg-paper-2 opacity-45"
                  }`}
                >
                  <span className="flex items-center gap-1.5 font-display text-[15px] font-semibold">
                    {!unlocked && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-3.5">
                        <rect x="3" y="11" width="18" height="10" rx="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    )}
                    {unlocked && done(i) && <span className="text-teal">✓</span>}
                    {item.title}
                  </span>
                  <span className="mt-1 block text-[12px] text-muted-foreground">
                    {unlocked ? `${item.text.slice(0, 46)}...` : "Finish the previous text first"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
