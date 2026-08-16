import { LEVELS, type Level } from "@/lib/pawol/data";

interface SetupScreenProps {
  level: Level | null;
  onLevel: (l: Level) => void;
  onStartCall: () => void;
  onStartReading: () => void;
  onSignOut: () => void;
  userLabel: string;
}

export function SetupScreen({
  level,
  onLevel,
  onStartCall,
  onStartReading,
  onSignOut,
  userLabel,
}: SetupScreenProps) {
  const ready = Boolean(level);

  return (
    <div className="scroll-soft flex-1 overflow-y-auto px-5 py-6">
      <h1 className="font-display text-[22px] font-semibold leading-tight">
        Practice your English, stress free
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Choose your level and start speaking out loud.
      </p>

      <p className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
        What is your level?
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
          Talk with the teacher
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={onStartReading}
          className="rounded-2xl border-2 border-amber bg-amber-soft px-4 py-4 font-display text-[17px] font-semibold text-ink transition-opacity disabled:opacity-40"
        >
          Read a text out loud
        </button>
        <p className="mt-1 text-center text-[12px] text-muted-foreground">
          Your progress is saved to your account.
        </p>
        {userLabel && (
          <p className="text-center text-[12px] text-muted-foreground">
            Signed in as <span className="text-ink-2">{userLabel}</span>
          </p>
        )}
        <button
          type="button"
          onClick={onSignOut}
          className="mx-auto text-[12.5px] font-semibold text-signal underline underline-offset-2"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
