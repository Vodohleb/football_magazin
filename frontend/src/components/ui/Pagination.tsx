import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/cn";

interface PaginationProps {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pages, onChange }: PaginationProps) {
  if (pages <= 1) return null;

  const numbers: (number | "...")[] = [];
  for (let i = 1; i <= pages; i += 1) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) {
      numbers.push(i);
    } else if (numbers[numbers.length - 1] !== "...") {
      numbers.push("...");
    }
  }

  const buttonBase =
    "flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition";

  return (
    <div className="flex items-center justify-center gap-2">
      <button
        type="button"
        className={cn(
          buttonBase,
          "border-white/10 text-slate-300 hover:border-neon/60 hover:text-neon disabled:opacity-40",
        )}
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Предыдущая страница"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {numbers.map((item, index) =>
        item === "..." ? (
          <span key={`gap-${index}`} className="px-1 text-slate-500">
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={cn(
              buttonBase,
              item === page
                ? "border-neon bg-neon text-night-950"
                : "border-white/10 text-slate-300 hover:border-neon/60 hover:text-neon",
            )}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className={cn(
          buttonBase,
          "border-white/10 text-slate-300 hover:border-neon/60 hover:text-neon disabled:opacity-40",
        )}
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Следующая страница"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
