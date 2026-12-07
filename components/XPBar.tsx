import { levelForXP } from "@/lib/gamification";

export default function XPBar({ xp }: { xp: number }) {
  const level = levelForXP(xp);

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(level.progress)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${level.name} — ${xp} XP`}
    >
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <span className="text-body-sm font-medium">{level.name}</span>
        <span className="font-mono num text-micro text-textMuted">
          {xp} XP
        </span>
      </div>

      {/* The track sits on surface3 rather than the page background so the bar
          still reads as an object when it lands inside a panel. */}
      <div className="h-1.5 w-full bg-surface3 rounded-full overflow-hidden">
        <div
          className="h-full bg-signal rounded-full transition-[width] duration-500 ease-out"
          style={{ width: `${level.progress}%` }}
        />
      </div>

      <p className="font-mono num text-micro text-textFaint mt-2">
        {level.next ? `${level.xpToNext} XP to ${level.next}` : "Max level reached"}
      </p>
    </div>
  );
}
