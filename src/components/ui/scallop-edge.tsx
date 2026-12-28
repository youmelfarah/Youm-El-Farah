import * as React from "react";
import { cn } from "@/lib/cn";

/** Horizontal scalloped lace hem. Decorative; colour comes from `text-*`. */
export function ScallopEdge({ className }: { className?: string }) {
  const id = React.useId();
  return (
    <svg aria-hidden="true" className={cn("pointer-events-none block h-5 w-full", className)}>
      <defs>
        <pattern id={id} width="32" height="20" patternUnits="userSpaceOnUse">
          <path
            fillRule="evenodd"
            d="M0 20V16A16 16 0 0 1 32 16V20ZM16 6.6a2.4 2.4 0 1 0 0 4.8a2.4 2.4 0 1 0 0-4.8ZM8 11.4a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2ZM24 11.4a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2Z"
            fill="currentColor"
          />
        </pattern>
      </defs>
      <rect width="100%" height="20" fill={`url(#${id})`} />
    </svg>
  );
}
