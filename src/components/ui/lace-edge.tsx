import * as React from "react";
import { cn } from "@/lib/cn";

const PETALS = [0, 72, 144, 216, 288];

/** Vertical lace trim matching the hem of the hero veil. Decorative; colour comes from `text-*`. */
export function LaceEdge({ className }: { className?: string }) {
  const id = React.useId();
  return (
    <svg aria-hidden="true" className={cn("pointer-events-none h-full w-12", className)}>
      <defs>
        <pattern id={id} width="48" height="38" patternUnits="userSpaceOnUse">
          <path d="M36 0 Q54 19 36 38" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M1 0V38" stroke="currentColor" strokeWidth="1.5" />
          <g transform="translate(22 19)" fill="currentColor">
            {PETALS.map((angle) => (
              <ellipse key={angle} cx="0" cy="-7.5" rx="4" ry="5" transform={`rotate(${angle})`} />
            ))}
          </g>
        </pattern>
      </defs>
      <rect width="48" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
