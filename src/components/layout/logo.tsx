import { Hexagon } from "lucide-react";

// Pengganti sementara: file logo rubah Haltev belum tersedia (DESIGN-SYSTEM §13).
export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="relative grid size-9 place-items-center text-primary">
        <Hexagon className="size-9" strokeWidth={1.75} aria-hidden />
        <span className="absolute text-sm font-semibold">H</span>
      </span>
      <span className={compact ? "sr-only" : "text-lg font-semibold"}>Haltev</span>
    </span>
  );
}
