import { levelLabel, PASS_SCORE, type Level } from "@/lib/pawol/data";

interface ProfileScreenProps {
  firstName: string;
  lastName: string;
  email: string;
  level: Level;
  onSignOut: () => void;
}

export function ProfileScreen({ firstName, lastName, email, level, onSignOut }: ProfileScreenProps) {
  const full = [firstName, lastName].filter(Boolean).join(" ");
  const initials = (full || email || "?").slice(0, 2).toUpperCase();

  return (
    <div className="scroll-soft flex-1 overflow-y-auto px-5 py-6">
      <div className="flex items-center gap-4">
        <div className="flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-teal to-amber font-display text-[22px] font-semibold text-paper-2">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-[20px] font-semibold">{full || "Learner"}</p>
          <p className="truncate text-[13px] text-muted-foreground">{email}</p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border-2 border-line bg-paper-2 px-4 py-4">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
          Current level
        </p>
        <p className="mt-1 font-display text-[18px] font-semibold text-teal-dark">{levelLabel(level)}</p>
        <p className="mt-1.5 text-[12.5px] text-muted-foreground">
          Your level moves up automatically when you pass every text with {PASS_SCORE}% or more.
        </p>
      </div>

      <button
        type="button"
        onClick={onSignOut}
        className="mt-6 w-full rounded-2xl border-2 border-signal px-4 py-3.5 font-display text-[15px] font-semibold text-signal"
      >
        Sign out
      </button>
    </div>
  );
}
