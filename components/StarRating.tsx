"use client";

export function StarDisplay({ value, size = "text-sm" }: { value: number; size?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={`${size} text-gold commit-tag`} aria-label={`${value} out of 5 stars`}>
      {"★".repeat(rounded)}
      <span className="text-line">{"★".repeat(Math.max(0, 5 - rounded))}</span>
    </span>
  );
}

export function StarInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm text-inkmuted">{label}</span>
      <div className="flex gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            onClick={() => onChange(n)}
            className={`text-lg leading-none transition-colors ${
              n <= value ? "text-gold" : "text-line hover:text-gold/50"
            }`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );
}
