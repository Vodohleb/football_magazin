import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/cn";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
  size?: "sm" | "md";
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  className,
  size = "md",
}: QuantityStepperProps) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const buttonClass =
    size === "sm" ? "h-8 w-8" : "h-10 w-10";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-xl border border-white/10 bg-night-900/70",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Уменьшить количество"
        className={cn(
          "flex items-center justify-center text-slate-400 transition hover:text-neon disabled:opacity-40",
          buttonClass,
        )}
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span
        className={cn(
          "min-w-9 text-center text-sm font-bold text-slate-100",
          size === "sm" && "min-w-8",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Увеличить количество"
        className={cn(
          "flex items-center justify-center text-slate-400 transition hover:text-neon disabled:opacity-40",
          buttonClass,
        )}
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
