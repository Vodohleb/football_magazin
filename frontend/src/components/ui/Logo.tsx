import { Link } from "react-router-dom";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-3">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-night-900 ring-1 ring-white/10 transition group-hover:ring-neon/50">
        <svg viewBox="0 0 32 32" className="h-7 w-7">
          <circle
            cx="16"
            cy="16"
            r="10"
            fill="none"
            stroke="#c8ff1a"
            strokeWidth="1.6"
          />
          <path
            d="M16 6.5l3.4 2.5-1.3 4.1h-4.2L12.6 9z"
            fill="#c8ff1a"
          />
          <path
            d="M6.2 13.4l4.2 1.3.8 4-3.6 2.1z"
            fill="#c8ff1a"
            opacity=".55"
          />
          <path
            d="M25.8 13.4l-1.4 7.4-3.6-2.1.8-4z"
            fill="#c8ff1a"
            opacity=".55"
          />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-base font-bold uppercase leading-none tracking-tight text-slate-100">
          Football
          <span className="block text-neon">Shop</span>
        </span>
      )}
    </Link>
  );
}
