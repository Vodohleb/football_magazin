import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-gradient-to-r from-night-800 via-night-700 to-night-800",
        className,
      )}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="panel overflow-hidden p-3">
      <Skeleton className="aspect-square w-full" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-5 w-1/2" />
      </div>
    </div>
  );
}
