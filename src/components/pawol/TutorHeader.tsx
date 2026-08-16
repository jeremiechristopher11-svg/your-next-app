import { tutorNames, DEFAULT_LANG } from "@/lib/pawol/data";

interface TutorHeaderProps {
  status: string;
  onBack?: () => void;
}

export function TutorHeader({ status, onBack }: TutorHeaderProps) {
  const name = tutorNames[DEFAULT_LANG];
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex items-center gap-3 bg-ink px-4 py-3 text-paper-2">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="-ml-1 flex size-8 items-center justify-center rounded-full text-paper-2/80 hover:bg-paper-2/10"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}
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
      <span className="rounded-full border border-amber bg-amber px-2.5 py-1 text-[11px] font-semibold text-ink">
        English
      </span>
    </header>
  );
}
