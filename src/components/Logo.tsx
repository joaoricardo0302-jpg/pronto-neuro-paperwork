import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-bold tracking-tight text-foreground", className)}>
      <svg viewBox="0 0 64 64" className="size-9 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="15" className="fill-primary" />
        <path d="M19 14h19l9 9v25a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3z" className="fill-primary-foreground" />
        <path d="M38 14v7a2 2 0 0 0 2 2h7z" className="fill-accent" />
        <path d="M23 31h18M23 37h18M23 43h11" className="stroke-primary" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      <span className="text-xl">Letra Clara</span>
    </span>
  );
}
