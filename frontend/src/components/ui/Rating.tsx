import { Star } from "lucide-react";

import { cn } from "@/lib/cn";

export function Rating({
  value,
  className,
  showValue = true,
}: {
  value: number;
  className?: string;
  showValue?: boolean;
}) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = rounded >= star;
        const half = !filled && rounded >= star - 0.5;
        return (
          <Star
            key={star}
            className={cn(
              "h-3.5 w-3.5",
              filled || half ? "text-neon" : "text-night-600",
            )}
            fill={filled ? "currentColor" : half ? "url(#half)" : "none"}
            strokeWidth={1.6}
          />
        );
      })}
      {showValue && (
        <span className="ml-1 text-xs font-semibold text-slate-400">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
}
