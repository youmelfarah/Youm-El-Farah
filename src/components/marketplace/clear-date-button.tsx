"use client";

import * as React from "react";
import { useLocalizedRouter as useRouter } from "@/i18n/client";
import { Button } from "@/components/ui/button";
import { clearWeddingDate } from "@/lib/wedding-date";

/** The saved date lives in a cookie, so a plain link would keep filtering by it */
export function ClearDateButton({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  return (
    <Button
      type="button"
      size="lg"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await clearWeddingDate();
          router.push(href);
          router.refresh();
        })
      }
    >
      {children}
    </Button>
  );
}
