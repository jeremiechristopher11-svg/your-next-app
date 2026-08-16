import teacherImg from "@/assets/mode-teacher.jpg";
import readingImg from "@/assets/mode-reading.jpg";
import pronunciationImg from "@/assets/mode-pronunciation.jpg";
import topicsImg from "@/assets/mode-topics.jpg";
import describeImg from "@/assets/mode-describe.jpg";
import debatesImg from "@/assets/mode-debates.jpg";
import listeningImg from "@/assets/mode-listening.jpg";
import levelTestImg from "@/assets/mode-level-test.jpg";
import partnerImg from "@/assets/mode-partner.jpg";
import { levelLabel, PASS_SCORE, type Level } from "@/lib/pawol/data";

export type PracticeMode = "call" | "reading" | "peer";

interface ModeCard {
  id: string;
  title: string;
  image: string;
  tint: string;
  mode?: PracticeMode;
}

const cards: ModeCard[] = [
  { id: "call", title: "Talk with the teacher", image: teacherImg, tint: "bg-teal-soft", mode: "call" },
  { id: "reading", title: "Read a text out loud", image: readingImg, tint: "bg-amber-soft", mode: "reading" },
  { id: "peer", title: "Call a partner", image: partnerImg, tint: "bg-teal-soft", mode: "peer" },
  { id: "pronunciation", title: "Pronunciation drill", image: pronunciationImg, tint: "bg-signal/10" },
  { id: "topics", title: "Topics", image: topicsImg, tint: "bg-teal-soft" },
  { id: "describe", title: "Describe an image", image: describeImg, tint: "bg-amber-soft" },
  { id: "debates", title: "Debates", image: debatesImg, tint: "bg-signal/10" },
  { id: "listening", title: "Listening", image: listeningImg, tint: "bg-teal-soft" },
  { id: "level-test", title: "Test your level", image: levelTestImg, tint: "bg-amber-soft" },
];


interface PracticeScreenProps {
  firstName: string;
  level: Level;
  done: number;
  total: number;
  onOpen: (mode: PracticeMode) => void;
}

export function PracticeScreen({ firstName, level, done, total, onOpen }: PracticeScreenProps) {
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="scroll-soft flex-1 overflow-y-auto">
      <div className="rounded-b-[28px] bg-ink px-5 pb-7 pt-6 text-paper-2">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-amber">
          {levelLabel(level)} level
        </p>
        <h1 className="mt-1 font-display text-[24px] font-semibold leading-tight">
          {firstName ? `Keep going, ${firstName}` : "Keep going"}
        </h1>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-paper-2/15">
          <div className="h-full rounded-full bg-gradient-to-r from-teal to-amber" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-[12.5px] text-ink-soft">
          {done} / {total} texts passed · reach {PASS_SCORE}% on each one to unlock the next level
        </p>
      </div>

      <div className="px-4 py-5">
        <h2 className="font-display text-[19px] font-semibold">Learning modes</h2>
        <div className="mt-3 grid grid-cols-2 gap-3.5">
          {cards.map((card) => {
            const locked = !card.mode;
            return (
              <button
                key={card.id}
                type="button"
                disabled={locked}
                onClick={() => card.mode && onOpen(card.mode)}
                className={`relative overflow-hidden rounded-2xl border-2 border-line bg-paper-2 text-left shadow-[0_6px_18px_rgba(22,33,62,0.08)] transition-transform ${
                  locked ? "opacity-70" : "hover:-translate-y-0.5 hover:border-teal/60"
                }`}
              >
                <img
                  src={card.image}
                  alt=""
                  loading="lazy"
                  width={640}
                  height={640}
                  className="aspect-square w-full object-cover"
                />
                {locked && (
                  <span className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full border-2 border-ink bg-paper-2 text-ink">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
                      <rect x="3" y="11" width="18" height="10" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                )}
                <span className={`block px-3 py-2.5 font-display text-[14px] font-semibold leading-snug ${card.tint}`}>
                  {card.title}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-center text-[12px] text-muted-foreground">
          Locked modes open as PaWòl grows.
        </p>
      </div>
    </div>
  );
}
