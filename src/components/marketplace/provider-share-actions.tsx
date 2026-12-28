"use client";

import { useT } from "@/i18n/client";
import * as React from "react";
import { Copy, ShareNetwork, WhatsappLogo } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ProviderShareActions({
  providerName,
  profileUrl,
}: {
  providerName: string;
  profileUrl: string;
}) {
  const t = useT();
  const [canNativeShare, setCanNativeShare] = React.useState(false);

  React.useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function"
    );
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      toast.success(t("تم نسخ رابط الصفحة"));
    } catch {
      toast.error(t("تعذر نسخ الرابط تلقائياً"));
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: t("{0} | يوم الفرح", providerName),
        text: t("شاهدي خدمات {0} على منصة يوم الفرح", providerName),
        url: profileUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    t("{0} على يوم الفرح:\n{1}", providerName, profileUrl)
  )}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="text-xs gap-1.5 min-h-10"
      >
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
          <WhatsappLogo className="h-4 w-4 text-accent-text" weight="fill" />
          <span>{t("مشاركة واتساب")}</span>
        </a>
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => void handleCopy()}
        className="text-xs gap-1.5 min-h-10"
      >
        <Copy className="h-4 w-4 text-text-muted" weight="light" />
        <span>{t("نسخ الرابط")}</span>
      </Button>

      {canNativeShare && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void handleNativeShare()}
          className="text-xs gap-1.5 min-h-10"
        >
          <ShareNetwork className="h-4 w-4 text-accent-text" weight="light" />
          <span>{t("مشاركة")}</span>
        </Button>
      )}
    </div>
  );
}
