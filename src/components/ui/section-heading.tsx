import * as React from "react";
import { cn } from "@/lib/cn";

export interface SectionHeadingProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: "h1" | "h2" | "h3";
  title: string;
  description?: string;
  align?: "start" | "center";
}

export function SectionHeading({
  as: HeadingTag = "h2",
  title,
  description,
  align = "start",
  className,
  ...props
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5",
        align === "center" ? "items-center text-center mx-auto max-w-2xl" : "items-start text-start max-w-3xl",
        className
      )}
      {...props}
    >
      <HeadingTag className="font-bold text-text">
        {title}
      </HeadingTag>
      {description && (
        <p className="text-base text-text-muted leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
