import { useState } from "react";
import { LEVELS, type Level } from "@/lib/pawol/data";

interface OnboardingScreenProps {
  firstName: string;
  onConfirm: (level: Level) => void;
}

export function OnboardingScreen({ firstName, onConfirm }: OnboardingScreenProps) {
  const [level, setLevel] = useState<Level | null>(null);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-ink text-paper-2">
      <div className="scroll-soft flex-1 overflow-y-auto px-6 pb-6 pt-10">
        <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-amber">Welcome</p>
        <h1 className="mt-2 font-display text-[30px] font-semibold leading-tight">
          {firstName ? `Hi ${firstName}!` : "Hi there!"}
          <br />
          Where do you start?
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
          Pick your level once. After that, PaWòl guides you level by level — you only move up when
          you finish the work.
        </p>

        <div className="mt-8 grid gap-3">
          {LEVELS.map((l) => {
            const on = level === l.value;
            return (
              <button
                key={l.value}
                type="button"
                onClick={() => setLevel(l.value)}
                className={`rounded-2xl border-2 px-4 py-4 text-left transition-all ${
                  on
                    ? "border-amber bg-amber text-ink shadow-[0_10px_24px_rgba(0,0,0,0.25)]"
                    : "border-paper-2/15 bg-paper-2/5 text-paper-2 hover:border-amber/60"
                }`}
              >
                <span className="block font-display text-[18px] font-semibold">{l.label}</span>
                <span className={`mt-1 block text-[12.5px] ${on ? "text-ink-2" : "text-ink-soft"}`}>
                  {l.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-paper-2/10 px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
        <button
          type="button"
          disabled={!level}
          onClick={() => level && onConfirm(level)}
          className="w-full rounded-2xl bg-teal px-4 py-4 font-display text-[17px] font-semibold text-primary-foreground transition-opacity disabled:opacity-40"
        >
          Start learning
        </button>
      </div>
    </div>
  );
}
