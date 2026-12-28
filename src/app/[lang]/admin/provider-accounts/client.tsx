"use client";

import { translateDeep } from "@/i18n/translate";
import { useT } from "@/i18n/client";
import { useState, useEffect, useCallback } from "react";
import { useLocalizedRouter as useRouter } from "@/i18n/client";
import { Copy, Check, Key, Trash } from "@phosphor-icons/react";
import {
  createProviderAction,
  deleteProviderAccountAction,
  resetProviderPasswordAction,
  toggleProviderActiveAction,
  listProvidersAction,
} from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent as DialogContent_SRC,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent as TooltipContent_SRC,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  MobileCardList,
  MobileCardItem,
  MobileCardRow,
} from "@/components/ui/table";

type Provider = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  hasSubscriptions: boolean;
};

const SUBSCRIPTION_BLOCK_REASON_SRC = "له سجل اشتراكات — استخدم التعطيل بدل الحذف";

export function ProviderAccountsClient() {
  const t = useT();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const loadProviders = useCallback(async () => {
    setLoading(true);
    const result = await listProvidersAction();
    setProviders(result.providers);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text sm:text-3xl">{t("حسابات مقدمي الخدمة")}</h1>
          <p className="mt-1 text-xs text-text-muted">{t("إدارة الحسابات، إنشاء بيانات دخول جديدة، وإعادة تعيين كلمات المرور.")}</p>
        </div>
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          variant={showCreateForm ? "secondary" : "primary"}
        >
          {showCreateForm ? t("إلغاء") : t("إنشاء حساب مقدم خدمة")}
        </Button>
      </div>

      {showCreateForm && (
        <CreateProviderForm
          onCreated={() => {
            setShowCreateForm(false);
            loadProviders();
          }}
        />
      )}

      {loading ? (
        <Card className="p-8 text-center text-xs text-text-muted">{t("جارٍ التحميل...")}</Card>
      ) : providers.length === 0 ? (
        <Card className="p-8 text-center text-xs text-text-muted">{t("لا يوجد مقدمو خدمة بعد.")}</Card>
      ) : (
        <ProvidersTable
          providers={providers}
          onUpdate={loadProviders}
          onDeleted={(deletedId) =>
            setProviders((prev) => prev.filter((p) => p.id !== deletedId))
          }
        />
      )}
    </div>
  );
}

function CreateProviderForm({ onCreated }: { onCreated: () => void }) {
  const t = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const generatePassword = () => {
    const chars =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let pass = "";
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    for (let i = 0; i < 16; i++) {
      pass += chars[array[i] % chars.length];
    }
    setPassword(pass);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await createProviderAction({ name, email, password });

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    if (result.temporaryPassword) {
      setTempPassword(result.temporaryPassword);
    }
    setLoading(false);
  };

  const copyPassword = async () => {
    await navigator.clipboard.writeText(tempPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (tempPassword) {
    return (
      <Card className="border-warning/40 bg-warning-muted/30 p-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-text">{t("تم إنشاء حساب مقدم الخدمة بنجاح")}</h3>
          <p className="mt-1 text-xs text-text-muted">{t("يرجى حفظ كلمة المرور المؤقتة ومشاركتها مع مقدم الخدمة، فلن تظهر مرة أخرى.")}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <code
            className="flex-1 rounded-[4px] border border-border bg-surface-raised px-3.5 py-2 tabular-nums text-sm text-text"
            dir="ltr"
          >
            {tempPassword}
          </code>
          <Button
            type="button"
            variant="secondary"
            onClick={copyPassword}
            className="shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-success" weight="bold" />
                <span>{t("تم النسخ!")}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-text-muted" weight="light" />
                <span>{t("نسخ")}</span>
              </>
            )}
          </Button>
        </div>

        <Button onClick={onCreated} variant="primary" className="w-full">{t("تم الحفظ ومتابعة")}</Button>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <CardHeader className="p-0 pb-4 mb-4 border-b border-border">
        <CardTitle>{t("بيانات حساب مقدم الخدمة الجديد")}</CardTitle>
        <CardDescription>{t("سيُطلب من مقدم الخدمة تغيير كلمة المرور عند أول تسجيل دخول.")}</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("الاسم")} required>
          <Input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>

        <Field label={t("البريد الإلكتروني")} required>
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            dir="ltr"
          />
        </Field>

        <Field label={t("كلمة المرور المؤقتة")} required>
          <div className="flex gap-2">
            <Input
              type="text"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              dir="ltr"
              className="flex-1"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={generatePassword}
              className="shrink-0 text-xs"
            >
              <Key className="h-4 w-4" weight="light" />
              <span>{t("توليد تلقائي")}</span>
            </Button>
          </div>
        </Field>

        <Button
          type="submit"
          loading={loading}
          variant="primary"
          className="w-full"
        >{t("إنشاء الحساب")}</Button>
        {error && (
          <p className="rounded-[4px] border border-danger/30 bg-danger-muted p-2 text-xs text-danger">
            {error}
          </p>
        )}
      </form>
    </Card>
  );
}

function DeleteProviderButton({
  provider,
  busy,
  onRequestDelete,
}: {
  provider: Provider;
  busy: boolean;
  onRequestDelete: (provider: Provider) => void;
}) {
  const t = useT();
  const SUBSCRIPTION_BLOCK_REASON = translateDeep(SUBSCRIPTION_BLOCK_REASON_SRC, t);
  const TooltipContent = translateDeep(TooltipContent_SRC, t);
  if (provider.isActive) {
    return null;
  }

  if (provider.hasSubscriptions) {
    return (
      <div className="inline-flex flex-col items-end gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              tabIndex={0}
              className="inline-flex cursor-not-allowed"
              title={SUBSCRIPTION_BLOCK_REASON}
            >
              <Button size="sm" variant="danger" disabled className="gap-1">
                <Trash className="h-3.5 w-3.5" weight="light" />
                <span>{t("حذف")}</span>
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>{SUBSCRIPTION_BLOCK_REASON}</TooltipContent>
        </Tooltip>
        <span className="text-xs text-text-muted">
          {SUBSCRIPTION_BLOCK_REASON}
        </span>
      </div>
    );
  }

  return (
    <Button
      size="sm"
      variant="danger"
      onClick={() => onRequestDelete(provider)}
      disabled={busy}
      className="gap-1"
    >
      <Trash className="h-3.5 w-3.5" weight="light" />
      <span>{t("حذف")}</span>
    </Button>
  );
}

function ProvidersTable({
  providers,
  onUpdate,
  onDeleted,
}: {
  providers: Provider[];
  onUpdate: () => void;
  onDeleted: (deletedId: string) => void;
}) {
  const t = useT();
  const DialogContent = translateDeep(DialogContent_SRC, t);
  const router = useRouter();
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [resetResult, setResetResult] = useState<{
    userId: string;
    password: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Provider | null>(null);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const openDeleteDialog = (provider: Provider) => {
    if (provider.isActive || provider.hasSubscriptions) return;
    setDeleteTarget(provider);
    setConfirmEmail("");
    setDeleteError("");
  };

  const handleConfirmDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTarget || confirmEmail.trim() !== deleteTarget.email) return;

    setDeleteLoading(true);
    setDeleteError("");

    try {
      const result = await deleteProviderAccountAction({
        userId: deleteTarget.id,
        confirmEmail,
      });

      if (!result.ok) {
        setDeleteError(result.error || t("تعذر حذف الحساب"));
        return;
      }

      const deletedId = deleteTarget.id;
      setDeleteTarget(null);
      setConfirmEmail("");
      setResetResult((prev) => (prev?.userId === deletedId ? null : prev));
      onDeleted(deletedId);
      toast.success(t("تم حذف حساب مقدم الخدمة وجميع بياناته نهائياً"));
      router.refresh();
    } catch {
      setDeleteError(t("حدث خطأ أثناء حذف الحساب"));
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleResetPassword = async (userId: string) => {
    if (!confirm(t("هل أنت متأكد من إعادة تعيين كلمة المرور؟"))) return;

    setActionLoading(userId);
    const result = await resetProviderPasswordAction({ userId });
    setActionLoading(null);

    if (result.error) {
      alert(result.error);
      return;
    }

    if (result.temporaryPassword) {
      setResetResult({ userId, password: result.temporaryPassword });
    }
    onUpdate();
  };

  const handleToggleActive = async (userId: string) => {
    const provider = providers.find((p) => p.id === userId);
    const action = provider?.isActive ? t("تعطيل") : t("تفعيل");
    if (!confirm(t("هل أنت متأكد من {0} هذا الحساب؟", action))) return;

    setActionLoading(userId);
    const result = await toggleProviderActiveAction({ userId });
    setActionLoading(null);

    if (result.error) {
      alert(result.error);
      return;
    }

    onUpdate();
  };

  const copyPassword = async (password: string) => {
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const canConfirmDelete = Boolean(
    deleteTarget && confirmEmail.trim() === deleteTarget.email
  );

  return (
    <TooltipProvider delayDuration={150}>
      <div className="space-y-4">
      {resetResult && (
        <Card className="border-warning/40 bg-warning-muted/30 p-4 space-y-2">
          <p className="font-semibold text-text text-xs">{t("تمت إعادة تعيين كلمة المرور (لن تظهر مرة أخرى):")}</p>
          <div className="flex items-center gap-2">
            <code
              className="flex-1 rounded-[4px] border border-border bg-surface-raised px-3 py-1.5 tabular-nums text-sm text-text"
              dir="ltr"
            >
              {resetResult.password}
            </code>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => copyPassword(resetResult.password)}
            >
              {copied ? t("تم النسخ!") : t("نسخ")}
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setResetResult(null)}
            className="text-xs text-text-muted underline cursor-pointer"
          >{t("إغلاق")}</button>
        </Card>
      )}

      {/* Mobile Card List */}
      <MobileCardList>
        {providers.map((provider) => (
          <MobileCardItem key={provider.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-text">{provider.name}</p>
                <p className="text-xs text-text-muted tabular-nums" dir="ltr">
                  {provider.email}
                </p>
              </div>
              <Badge variant={provider.isActive ? "success" : "danger"} size="sm">
                {provider.isActive ? t("نشط") : t("معطل")}
              </Badge>
            </div>

            <div className="border-y border-border py-2 text-xs space-y-1">
              <MobileCardRow label={t("تغيير كلمة المرور إلزامي")}>
                {provider.mustChangePassword ? (
                  <Badge variant="warning" size="sm">{t("نعم")}</Badge>
                ) : (
                  <span className="text-text-muted">{t("لا")}</span>
                )}
              </MobileCardRow>
              <MobileCardRow label={t("تاريخ الإنشاء")}>
                <span className="tabular-nums">
                  {new Date(provider.createdAt).toLocaleDateString("en-US")}
                </span>
              </MobileCardRow>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleResetPassword(provider.id)}
                disabled={actionLoading === provider.id}
                className="flex-1"
              >{t("إعادة تعيين كلمة المرور")}</Button>
              <Button
                size="sm"
                variant={provider.isActive ? "danger" : "accent"}
                onClick={() => handleToggleActive(provider.id)}
                disabled={actionLoading === provider.id}
              >
                {provider.isActive ? t("تعطيل") : t("تفعيل")}
              </Button>
              <DeleteProviderButton
                provider={provider}
                busy={actionLoading === provider.id}
                onRequestDelete={openDeleteDialog}
              />
            </div>
          </MobileCardItem>
        ))}
      </MobileCardList>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("الاسم")}</TableHead>
              <TableHead>{t("البريد الإلكتروني")}</TableHead>
              <TableHead>{t("الحالة")}</TableHead>
              <TableHead>{t("يجب تغيير كلمة المرور")}</TableHead>
              <TableHead>{t("تاريخ الإنشاء")}</TableHead>
              <TableHead className="text-end">{t("الإجراءات")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {providers.map((provider) => (
              <TableRow key={provider.id}>
                <TableCell className="font-medium">{provider.name}</TableCell>
                <TableCell dir="ltr" className="tabular-nums text-xs">
                  {provider.email}
                </TableCell>
                <TableCell>
                  <Badge variant={provider.isActive ? "success" : "danger"} size="sm">
                    {provider.isActive ? t("نشط") : t("معطل")}
                  </Badge>
                </TableCell>
                <TableCell>
                  {provider.mustChangePassword ? (
                    <Badge variant="warning" size="sm">{t("نعم")}</Badge>
                  ) : (
                    <span className="text-text-muted text-xs">{t("لا")}</span>
                  )}
                </TableCell>
                <TableCell className="tabular-nums text-xs text-text-muted">
                  {new Date(provider.createdAt).toLocaleDateString("en-US")}
                </TableCell>
                <TableCell className="text-end">
                  <div className="inline-flex items-start gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleResetPassword(provider.id)}
                      disabled={actionLoading === provider.id}
                    >{t("إعادة تعيين كلمة المرور")}</Button>
                    <Button
                      size="sm"
                      variant={provider.isActive ? "secondary" : "accent"}
                      onClick={() => handleToggleActive(provider.id)}
                      disabled={actionLoading === provider.id}
                    >
                      {provider.isActive ? t("تعطيل") : t("تفعيل")}
                    </Button>
                    <DeleteProviderButton
                      provider={provider}
                      busy={actionLoading === provider.id}
                      onRequestDelete={openDeleteDialog}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteLoading) {
            setDeleteTarget(null);
            setConfirmEmail("");
            setDeleteError("");
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-danger">{t("تأكيد حذف حساب مقدم الخدمة نهائياً")}</DialogTitle>
            <DialogDescription>{t("هذا الإجراء نهائي ولا يمكن التراجع عنه. سيتم حذف الحساب وجميع البيانات المرتبطة به:")}</DialogDescription>
          </DialogHeader>

          <ul className="list-disc space-y-1 ps-5 text-xs text-text-muted leading-relaxed">
            <li>{t("الملف الشخصي")}</li>
            <li>{t("العروض")}</li>
            <li>{t("معرض الصور والفيديوهات")}</li>
            <li>{t("التقييمات")}</li>
            <li>{t("طلبات العملاء")}</li>
            <li>{t("الإحصائيات")}</li>
            <li>{t("المفضلة")}</li>
          </ul>

          <div className="rounded-[4px] border border-border bg-surface-muted px-3 py-2 text-xs">
            <span className="text-text-muted">{t("البريد الإلكتروني للحساب:")}{" "}</span>
            <code dir="ltr" className="tabular-nums font-semibold text-text">
              {deleteTarget?.email}
            </code>
          </div>

          <form onSubmit={handleConfirmDelete} className="space-y-4">
            <Field
              label={t("اكتب البريد الإلكتروني للحساب بدقة للتأكيد")}
              htmlFor="delete-provider-confirm-email"
              required
            >
              <Input
                id="delete-provider-confirm-email"
                type="email"
                dir="ltr"
                autoComplete="off"
                placeholder={deleteTarget?.email}
                value={confirmEmail}
                onChange={(e) => setConfirmEmail(e.target.value)}
                required
              />
            </Field>

            {deleteError && (
              <p
                role="alert"
                className="rounded-[4px] border border-danger/30 bg-danger-muted p-2.5 text-xs text-danger"
              >
                {deleteError}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                disabled={deleteLoading}
                onClick={() => setDeleteTarget(null)}
              >{t("إلغاء")}</Button>
              <Button
                type="submit"
                variant="danger"
                disabled={!canConfirmDelete}
                loading={deleteLoading}
              >{t("تأكيد الحذف النهائي")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      </div>
    </TooltipProvider>
  );
}
