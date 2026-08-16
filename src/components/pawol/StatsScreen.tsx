import { getTexts, levelLabel, PASS_SCORE, type Lang, type Level } from "@/lib/pawol/data";
import { textKey } from "@/lib/pawol/progress";

interface StatsScreenProps {
  lang: Lang;
  level: Level;
  scores: Record<string, number>;
}

export function StatsScreen({ lang, level, scores }: StatsScreenProps) {
  const list = getTexts(lang, level);
  const values = list.map((_, i) => scores[textKey(lang, level, i)] ?? null);
  const attempted = values.filter((v): v is number => v !== null);
  const passed = attempted.filter((v) => v >= PASS_SCORE).length;
  const average = attempted.length
    ? Math.round(attempted.reduce((a, b) => a + b, 0) / attempted.length)
    : 0;
  const best = attempted.length ? Math.max(...attempted) : 0;

  const tiles = [
    { label: "Texts passed", value: `${passed}/${list.length}` },
    { label: "Average score", value: `${average}%` },
    { label: "Best score", value: `${best}%` },
    { label: "Level", value: levelLabel(level) },
  ];

  return (
    <div className="scroll-soft flex-1 overflow-y-auto px-5 py-6">
      <h1 className="font-display text-[24px] font-semibold">Statistics</h1>
      <p className="mt-1 text-sm text-muted-foreground">Your progress on the current level.</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border-2 border-line bg-paper-2 px-4 py-4">
            <p className="font-display text-[24px] font-semibold text-teal-dark">{t.value}</p>
            <p className="mt-1 text-[12px] text-muted-foreground">{t.label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-7 font-display text-[17px] font-semibold">Text by text</h2>
      <div className="mt-3 grid gap-2.5">
        {list.map((item, i) => {
          const score = values[i];
          return (
            <div key={item.title} className="rounded-xl border-2 border-line bg-paper-2 px-3.5 py-3">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-display text-[14.5px] font-semibold">{item.title}</p>
                <span
                  className={`text-[13px] font-semibold ${
                    score === null || score === undefined
                      ? "text-muted-foreground"
                      : score >= PASS_SCORE
                        ? "text-teal"
                        : "text-signal"
                  }`}
                >
                  {score === null || score === undefined ? "—" : `${score}%`}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className={`h-full rounded-full ${(score ?? 0) >= PASS_SCORE ? "bg-teal" : "bg-amber"}`}
                  style={{ width: `${score ?? 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
