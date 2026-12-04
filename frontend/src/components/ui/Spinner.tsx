import { Loader2 } from "lucide-react";

import { cn } from "@/lib/cn";

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-5 w-5 animate-spin text-neon", className)} />;
}

export function PageLoader({ label = "Загрузка..." }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-slate-400">
      <Spinner className="h-8 w-8" />
      <p className="text-sm uppercase tracking-widest">{label}</p>
    </div>
  );
}
