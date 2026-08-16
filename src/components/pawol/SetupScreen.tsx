import { LANGS, LEVELS, type Lang, type Level } from "@/lib/pawol/data";

interface SetupScreenProps {
  lang: Lang | null;
  level: Level | null;
  onLang: (l: Lang) => void;
  onLevel: (l: Level) => void;
  onStartCall: () => void;
  onStartReading: () => void;
  onSignOut: () => void;
  userLabel: string;
}

export function SetupScreen({
  lang,
  level,
  onLang,
  onLevel,
  onStartCall,
  onStartReading,
  onSignOut,
  userLabel,
}: SetupScreenProps) {
  const ready = Boolean(lang && level);

  return (
    <div className="scroll-soft flex-1 overflow-y-auto px-5 py-6">
      <h1 className="font-display text-[22px] font-semibold leading-tight">
        Pratike lang ou, san estrès
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Chwazi lang ou vle pratike a, epi nivo w.
      </p>

      <p className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
        Ki lang ou vle pratike?
      </p>
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {LANGS.map((l) => (
          <button
            key={l.value}
            type="button"
            onClick={() => onLang(l.value)}
            className={`rounded-xl border-2 bg-paper-2 px-2 py-3 text-left transition-colors ${
              lang === l.value ? "border-teal bg-teal-soft" : "border-line hover:border-teal/50"
            }`}
          >
            <span className="block font-display text-[15px] font-semibold">{l.label}</span>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">{l.hint}</span>
          </button>
        ))}
      </div>

      <p className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
        Ki nivo w ye?
      </p>
      <div className="mt-2.5 grid gap-2">
        {LEVELS.map((l) => (
          <button
            key={l.value}
            type="button"
            onClick={() => onLevel(l.value)}
            className={`rounded-xl border-2 px-3.5 py-3 text-left transition-colors ${
              level === l.value
                ? "border-amber bg-amber-soft"
                : "border-line bg-paper-2 hover:border-amber/50"
            }`}
          >
            <span className="block font-display text-[15px] font-semibold">{l.label}</span>
            <span className="mt-0.5 block text-[12px] text-muted-foreground">{l.hint}</span>
          </button>
        ))}
      </div>

      <div className="mt-7 grid gap-2.5">
        <button
          type="button"
          disabled={!ready}
          onClick={onStartCall}
          className="rounded-2xl bg-teal px-4 py-4 font-display text-[17px] font-semibold text-primary-foreground transition-opacity disabled:opacity-40"
        >
          Pale ak pwofesè a
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={onStartReading}
          className="rounded-2xl border-2 border-amber bg-amber-soft px-4 py-4 font-display text-[17px] font-semibold text-ink transition-opacity disabled:opacity-40"
        >
          Li yon tèks byen fò
        </button>
        <p className="mt-1 text-center text-[12px] text-muted-foreground">
          Pwogrè w konsève nan kont ou.
        </p>
        {userLabel && (
          <p className="text-center text-[12px] text-muted-foreground">
            Konekte kòm <span className="text-ink-2">{userLabel}</span>
          </p>
        )}
        <button
          type="button"
          onClick={onSignOut}
          className="mx-auto text-[12.5px] font-semibold text-signal underline underline-offset-2"
        >
          Dekonekte
        </button>
      </div>
    </div>
  );
}
