import { levelForXP } from "@/lib/gamification";

export default function XPBar({ xp }: { xp: number }) {
  const level = levelForXP(xp);
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="commit-tag text-brand font-medium">{level.name}</span>
        <span className="commit-tag text-inkmuted">
          {xp} XP{level.next ? ` · ${level.xpToNext} to ${level.next}` : " · max level"}
        </span>
      </div>
      <div className="h-1.5 w-full bg-paperdim rounded-full overflow-hidden">
        <div
          className="h-full bg-brand rounded-full transition-all"
          style={{ width: `${level.progress}%` }}
        />
      </div>
    </div>
  );
}
