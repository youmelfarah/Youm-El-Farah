"use client";

import { useT } from "@/i18n/client";
import { useState } from "react";
import { useLocalizedRouter as useRouter } from "@/i18n/client";
import { signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function LogoutButton({ className }: { className?: string }) {
  const t = useT();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    setLoading(true);
    try {
      await signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      onClick={handleLogout}
      loading={loading}
      className={className}
    >{t("تسجيل الخروج")}</Button>
  );
}
