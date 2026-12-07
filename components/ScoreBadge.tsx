function colorFor(score: number) {
  if (score >= 85) return "text-add bg-addbg";
  if (score >= 65) return "text-gold bg-gold/10";
  return "text-del bg-delbg";
}

export default function ScoreBadge({ label, score }: { label: string; score: number }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center num text-title font-semibold ${colorFor(score)}`}>
        {score}
      </div>
      <span className="text-micro text-textMuted">{label}</span>
    </div>
  );
}
