import { Star } from "lucide-react";

export function StarRating({ value, size = 14, showValue = false, count }: { value: number; size?: number; showValue?: boolean; count?: number }) {
  const v = Math.round(value);
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map(i => (
          <Star
            key={i}
            style={{ width: size, height: size }}
            className={i <= v ? "fill-gold text-gold" : "fill-muted text-muted"}
          />
        ))}
      </span>
      {showValue && <span className="text-xs text-muted-foreground font-medium">{value.toFixed(1)}{count !== undefined && ` (${count})`}</span>}
    </span>
  );
}
