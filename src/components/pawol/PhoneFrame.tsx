import type { ReactNode } from "react";
import { LANGS, tutorNames, type Lang } from "@/lib/pawol/data";

interface PhoneFrameProps {
  lang: Lang | null;
  status: string;
  onSelectLang?: ((lang: Lang) => void) | undefined;
  children: ReactNode;
}

export function PhoneFrame({ lang, status, onSelectLang, children }: PhoneFrameProps) {
  const name = lang ? tutorNames[lang] : "Pwofesè Lila";
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink p-0 sm:p-3">
      <div className="flex h-dvh w-full max-w-[420px] flex-col overflow-hidden bg-paper shadow-[0_30px_60px_rgba(0,0,0,0.35)] sm:h-[min(94dvh,780px)] sm:rounded-[28px]">
        <header className="flex items-center gap-3 bg-ink px-4 py-3 text-paper-2">
          <div
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal to-amber font-display text-[17px] font-semibold text-paper-2"
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[16.5px] font-semibold">{name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-soft">
              <span className="inline-block size-[7px] rounded-full bg-online" />
              {status}
            </p>
          </div>
          <div className="flex gap-1.5">
            {LANGS.map((l) => (
              <button
                key={l.value}
                type="button"
                onClick={() => onSelectLang?.(l.value)}
                disabled={!onSelectLang}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  lang === l.value
                    ? "border-amber bg-amber text-ink"
                    : "border-paper-2/25 text-ink-soft hover:border-paper-2/50"
                } ${onSelectLang ? "cursor-pointer" : "cursor-default"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
