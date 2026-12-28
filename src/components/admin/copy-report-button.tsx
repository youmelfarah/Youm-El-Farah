"use client";

import { useT } from "@/i18n/client";
import * as React from "react";
import { Copy, Check } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export interface CopyReportButtonProps {
  name: string;
  views: number;
  whatsapp: number;
  call: number;
}

export function CopyReportButton({
  name,
  views,
  whatsapp,
  call,
}: CopyReportButtonProps) {
  const t = useT();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    const message = t("أهلاً {0}، ملخص آخر 30 يوم على يوم الفرح: {1} زيارة لملفك، {2} ضغطة تواصل واتساب، {3} ضغطة اتصال.", name, views, whatsapp, call);
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      toast.success(t("تم نسخ التقرير الشهري بنجاح!"));
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Failed to copy report:", err);
      toast.error(t("فشل نسخ التقرير، يرجى المحاولة يدوياً."));
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className="min-h-11 gap-2 text-xs"
    >
      {copied ? (
        <Check className="h-4 w-4 text-success" weight="bold" />
      ) : (
        <Copy className="h-4 w-4" weight="light" />
      )}
      <span>{copied ? t("تم النسخ") : t("نسخ تقرير شهري")}</span>
    </Button>
  );
}
